/* POST /api/w-shop/v1/webhooks/fourthwall — Fourthwall's webhook deliveries.

   Fourthwall signs every delivery: header X-Fourthwall-Hmac-SHA256 is the base64 HMAC-SHA256 of
   the raw body with the webhook's secret (docs.fourthwall.com/webhooks/signature-verification).
   Unsigned or badly signed requests get 401 and change nothing.

   What we do with each event:
   - ORDER_PLACED: report the purchase to GA4 (Measurement Protocol) with the order's items and
     totals, credited to the shopper's GA client ID that we put in the cart's metadata when the
     cart was created (lib/w-shop/cart.ts). Checkout happens on Fourthwall's domain, so this
     is the only way the site's analytics sees a completed purchase.
   - ORDER_UPDATED with status CANCELLED: report a GA4 refund for that order.
   - Product and collection events: acknowledged. Catalog pages refresh from the edge cache
     within 5 minutes anyway (lib/w-shop/ssr.ts).
   - Anything else: acknowledged and ignored, so Fourthwall doesn't retry it.

   Fourthwall wants a 200 within 2 seconds and retries otherwise, so the GA4 call has a short
   timeout and its failure never fails the delivery. Logs carry event and order IDs only, never
   emails or addresses. */

import { createHmac, timingSafeEqual } from "crypto";
import type { NextApiRequest, NextApiResponse } from "next";
import { getGa4Target, getWebhookSecret } from "../../../../../lib/w-shop/config";

export const config = { api: { bodyParser: false } };

const MAX_BODY = 1024 * 1024;
const GA4_TIMEOUT_MS = 1200;

type FwMoney = { value: number; currency: string };
type FwOrderOffer = { id?: string; name?: string; slug?: string; variant?: { id?: string; name?: string; sku?: string; unitPrice?: FwMoney; quantity?: number } };
type FwOrder = {
  id?: string;
  friendlyId?: string;
  status?: string;
  amounts?: { subtotal?: FwMoney; shipping?: FwMoney; tax?: FwMoney; discount?: FwMoney; total?: FwMoney };
  offers?: FwOrderOffer[];
  metadata?: Record<string, string> | null;
};
type Envelope = { id?: string; type?: string; testMode?: boolean; data?: unknown };

async function readRaw(req: NextApiRequest): Promise<Buffer | null> {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_BODY) return null;
    chunks.push(chunk as Buffer);
  }
  return Buffer.concat(chunks);
}

function signatureOk(raw: Buffer, header: string | string[] | undefined, secret: string): boolean {
  if (typeof header !== "string" || !header) return false;
  const expected = createHmac("sha256", secret).update(raw).digest();
  let given: Buffer;
  try {
    given = Buffer.from(header, "base64");
  } catch {
    return false;
  }
  return given.length === expected.length && timingSafeEqual(given, expected);
}

/** Orders arrive either as the order itself or wrapped (`{ order: … }`) depending on the event. */
const orderOf = (data: unknown): FwOrder => ((data && typeof data === "object" && "order" in data ? (data as { order: unknown }).order : data) ?? {}) as FwOrder;

const money = (m?: FwMoney) => (m && typeof m.value === "number" ? m.value : undefined);

async function sendGa4(clientId: string, events: { name: string; params: Record<string, unknown> }[]): Promise<boolean> {
  const target = getGa4Target();
  if (!target) return false;
  const url = `https://www.google-analytics.com/mp/collect?measurement_id=${encodeURIComponent(target.measurementId)}&api_secret=${encodeURIComponent(target.apiSecret)}`;
  try {
    const res = await fetch(url, { method: "POST", body: JSON.stringify({ client_id: clientId, events }), signal: AbortSignal.timeout(GA4_TIMEOUT_MS) });
    return res.ok;
  } catch {
    return false;
  }
}

/** The shopper's GA client ID from the cart metadata, else a stable one per order so GA4 still counts it. */
function clientIdFor(order: FwOrder): string {
  const fromCart = order.metadata?.ga_client_id;
  if (fromCart && /^\d+\.\d+$/.test(fromCart)) return fromCart;
  const digits = createHmac("sha256", "es-w-order").update(order.id ?? order.friendlyId ?? "unknown").digest().readUInt32BE(0);
  return `${digits}.${Math.floor(Date.now() / 1000)}`;
}

async function onOrderPlaced(order: FwOrder, testMode: boolean) {
  const total = order.amounts?.total;
  const items = (order.offers ?? []).map((o) => ({
    item_id: o.slug ?? o.id,
    item_name: o.name,
    item_variant: o.variant?.name,
    price: money(o.variant?.unitPrice),
    quantity: o.variant?.quantity ?? 1,
  }));
  return sendGa4(clientIdFor(order), [
    {
      name: "purchase",
      params: {
        transaction_id: order.friendlyId ?? order.id,
        currency: total?.currency,
        value: money(total),
        tax: money(order.amounts?.tax),
        shipping: money(order.amounts?.shipping),
        discount: money(order.amounts?.discount),
        affiliation: "Essentially W Shop",
        ppid: order.metadata?.ppid,
        items,
        ...(testMode && { debug_mode: true }),
      },
    },
  ]);
}

async function onOrderCancelled(order: FwOrder, testMode: boolean) {
  return sendGa4(clientIdFor(order), [
    { name: "refund", params: { transaction_id: order.friendlyId ?? order.id, currency: order.amounts?.total?.currency, value: money(order.amounts?.total), ...(testMode && { debug_mode: true }) } },
  ]);
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return void res.status(405).json({ error: { code: "METHOD_NOT_ALLOWED" } });
  }
  const secret = getWebhookSecret();
  if (!secret) {
    console.error("[w-shop] webhook received but FOURTHWALL_WEBHOOK_SECRET is not set");
    // 503 so Fourthwall retries once the secret is configured, instead of losing the event.
    return void res.status(503).json({ error: { code: "NOT_CONFIGURED" } });
  }

  const raw = await readRaw(req);
  if (!raw) return void res.status(413).json({ error: { code: "PAYLOAD_TOO_LARGE" } });
  if (!signatureOk(raw, req.headers["x-fourthwall-hmac-sha256"], secret)) {
    console.warn("[w-shop] webhook rejected: bad signature");
    return void res.status(401).json({ error: { code: "BAD_SIGNATURE" } });
  }

  let event: Envelope;
  try {
    event = JSON.parse(raw.toString("utf8")) as Envelope;
  } catch {
    return void res.status(400).json({ error: { code: "BAD_JSON" } });
  }

  const type = event.type ?? "UNKNOWN";
  const testMode = Boolean(event.testMode);
  let action = "ignored";
  if (type === "ORDER_PLACED") {
    const order = orderOf(event.data);
    action = (await onOrderPlaced(order, testMode)) ? "ga4_purchase" : getGa4Target() ? "ga4_failed" : "ga4_not_configured";
    console.info(`[w-shop] webhook ${type} ${event.id ?? ""} order=${order.friendlyId ?? order.id ?? "?"} attributed=${Boolean(order.metadata?.ga_client_id)} test=${testMode} -> ${action}`);
  } else if (type === "ORDER_UPDATED") {
    const order = orderOf(event.data);
    if (order.status === "CANCELLED") action = (await onOrderCancelled(order, testMode)) ? "ga4_refund" : "ga4_skipped";
    console.info(`[w-shop] webhook ${type} ${event.id ?? ""} order=${order.friendlyId ?? order.id ?? "?"} status=${order.status ?? "?"} -> ${action}`);
  } else {
    console.info(`[w-shop] webhook ${type} ${event.id ?? ""} -> acknowledged`);
  }
  res.status(200).json({ data: { received: true, type, action } });
}

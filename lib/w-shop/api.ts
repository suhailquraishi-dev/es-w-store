/* Shared plumbing for /api/w-shop/v1/* routes: method checks, same-origin checks on
   mutations (CSRF, PRD §17), the { data } / { error } envelope, and mapping errors to safe
   status codes. Raw upstream errors and tokens never reach the response or the logs. */

import { randomUUID } from "crypto";
import type { NextApiRequest, NextApiResponse } from "next";
import { ShopConfigError } from "./config";
import { FourthwallError } from "./fourthwall";
import { CartStateError } from "./cart";
import type { ApiData, ApiError } from "./types";

type Method = "GET" | "POST" | "PATCH" | "DELETE";

export function allow(req: NextApiRequest, res: NextApiResponse, methods: Method[]): boolean {
  if (methods.includes(req.method as Method)) return true;
  res.setHeader("Allow", methods);
  fail(res, 405, "METHOD_NOT_ALLOWED", "Method not allowed");
  return false;
}

/** Mutations must come from our own pages: same Origin (or Referer) host as the request,
    and a JSON body, which a cross-site form can't send without a CORS preflight. */
export function sameOrigin(req: NextApiRequest, res: NextApiResponse): boolean {
  const host = req.headers["x-forwarded-host"] ?? req.headers.host;
  const source = req.headers.origin ?? req.headers.referer;
  let ok = false;
  if (typeof source === "string" && typeof host === "string") {
    try {
      ok = new URL(source).host === host.split(",")[0].trim();
    } catch {
      ok = false;
    }
  }
  const json = (req.headers["content-type"] ?? "").toLowerCase().startsWith("application/json");
  if (ok && (json || req.method === "DELETE")) return true;
  fail(res, 403, "FORBIDDEN", "This request isn't allowed.");
  return false;
}

export function ok<T>(res: NextApiResponse, data: T, status = 200, meta?: Record<string, unknown>) {
  res.setHeader("Cache-Control", "private, no-store");
  res.status(status).json({ data, ...(meta ? { meta } : {}) } satisfies ApiData<T>);
}

export function fail(res: NextApiResponse, status: number, code: string, message: string) {
  const requestId = randomUUID();
  res.setHeader("Cache-Control", "private, no-store");
  res.status(status).json({ error: { code, message, requestId } } satisfies ApiError);
  return requestId;
}

/** Provider error codes that mean "the shopper asked for something not possible right now". */
const CONFLICT_CODES = new Set(["CART_QUANTITY_TOO_HIGH", "CART_PROMOTION_REQUIREMENTS_NOT_MET"]);

export function handleError(res: NextApiResponse, err: unknown, route: string) {
  if (err instanceof CartStateError) {
    return fail(res, 409, err.code, err.message);
  }
  if (err instanceof ShopConfigError) {
    const id = fail(res, 503, "STORE_UNAVAILABLE", "The store is temporarily unavailable. Please try again later.");
    console.error(`[w-shop] ${route} config error (${id}): ${err.message}`);
    return id;
  }
  if (err instanceof FourthwallError) {
    if (CONFLICT_CODES.has(err.code)) {
      return fail(res, 409, err.code, "That quantity isn't available. Please choose fewer.");
    }
    if (err.status === 404) return fail(res, 404, "NOT_FOUND", "That item isn't available.");
    if (err.status === 400) return fail(res, 400, "INVALID_REQUEST", "That request couldn't be completed.");
    const id = fail(res, 502, "UPSTREAM_ERROR", "We couldn't reach the store just now. Please try again.");
    console.error(`[w-shop] ${route} upstream (${id}): ${err.message}`);
    return id;
  }
  const id = fail(res, 500, "INTERNAL", "Something went wrong. Please try again.");
  console.error(`[w-shop] ${route} (${id}):`, err instanceof Error ? err.message : "unknown error");
  return id;
}

/* ---------- Input validation ---------- */

/** Provider variant IDs are UUIDs per the spec. */
const VARIANT_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function parseVariantId(value: unknown): string | null {
  return typeof value === "string" && VARIANT_ID.test(value) ? value : null;
}

export function parseQuantity(value: unknown, { min, max }: { min: number; max: number }): number | null {
  return typeof value === "number" && Number.isInteger(value) && value >= min && value <= max ? value : null;
}

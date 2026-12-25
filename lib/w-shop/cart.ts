/* Guest cart: our session <-> the provider's cart. Server-only.

   The browser never sees or chooses a provider cart ID (PRD §17, IDOR). It holds one HttpOnly,
   SameSite=Lax cookie with the cart ID and currency, HMAC-signed with W_SHOP_SESSION_SECRET,
   so a forged or edited cookie is ignored and a new cart is started.

   V1 keeps no database: the provider cart is the source of truth and is re-read after every
   mutation. Prices always come from the provider; the client only sends variant IDs and
   quantities. */

import { createHmac, timingSafeEqual } from "crypto";
import type { NextApiRequest, NextApiResponse } from "next";
import { serialize, parse } from "cookie";
import { DEFAULT_CURRENCY, getSessionSecret, isSupportedCurrency, type SupportedCurrency } from "./config";
import {
  addToCart,
  changeCartQuantity,
  createCart,
  FourthwallError,
  getCart,
  removeFromCart,
  type FwCart,
} from "./fourthwall";
import { normalizeVariant } from "./catalog";
import { multiply } from "./money";
import type { CartLine, ShopCart } from "./types";
import { MAX_CART_LINE_QUANTITY } from "./limits";

const COOKIE = "es_w_cart";
/** 30 days (PRD §14), subject to the provider's own cart expiry. */
const MAX_AGE_S = 30 * 24 * 60 * 60;
export const MAX_LINE_QUANTITY = MAX_CART_LINE_QUANTITY;

type Session = { cartId: string; currency: SupportedCurrency };

function sign(payload: string): string {
  return createHmac("sha256", getSessionSecret()).update(payload).digest("base64url");
}

export function readSession(req: NextApiRequest): Session | null {
  const raw = parse(req.headers.cookie ?? "")[COOKIE];
  if (!raw) return null;
  const dot = raw.lastIndexOf(".");
  if (dot < 1) return null;
  const payload = raw.slice(0, dot);
  const given = Buffer.from(raw.slice(dot + 1));
  const expected = Buffer.from(sign(payload));
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as Partial<Session>;
    if (typeof parsed.cartId !== "string" || !parsed.cartId || !isSupportedCurrency(parsed.currency)) return null;
    return { cartId: parsed.cartId, currency: parsed.currency };
  } catch {
    return null;
  }
}

/* Only the store's API reads the cart, so the cookie is scoped to it. */
function setCookie(res: NextApiResponse, value: string, maxAge: number) {
  res.setHeader(
    "Set-Cookie",
    serialize(COOKIE, value, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/api/w-shop/",
      maxAge,
    }),
  );
}

export function writeSession(res: NextApiResponse, session: Session) {
  const payload = Buffer.from(JSON.stringify(session)).toString("base64url");
  setCookie(res, `${payload}.${sign(payload)}`, MAX_AGE_S);
}

export function clearSession(res: NextApiResponse) {
  setCookie(res, "", 0);
}

/* ---------- Normalizing ---------- */

export function toShopCart(cart: FwCart, currency: string, warnings: string[] = []): ShopCart {
  const lines: CartLine[] = cart.items.map((item) => {
    const v = normalizeVariant(item.variant, item.variant.product.name);
    return {
      variantId: v.id,
      productSlug: item.variant.product.slug,
      productName: item.variant.product.name,
      variantLabel: v.label,
      image: v.images[0] ?? null,
      quantity: item.quantity,
      unitPrice: v.price,
      lineTotal: multiply(v.price, item.quantity),
      stock: v.stock,
      inStock: v.inStock,
    };
  });
  const mismatched = lines.some((l) => l.unitPrice.currency !== currency);
  return {
    lines,
    itemCount: lines.reduce((n, l) => n + l.quantity, 0),
    subtotal: { amountMinor: lines.reduce((sum, l) => sum + l.lineTotal.amountMinor, 0), currency },
    currency,
    warnings: mismatched ? [...warnings, "Some prices came back in a different currency. Please refresh your cart."] : warnings,
  };
}

export const emptyCart = (currency: string = DEFAULT_CURRENCY): ShopCart => ({
  lines: [],
  itemCount: 0,
  subtotal: { amountMinor: 0, currency },
  currency,
  warnings: [],
});

/* ---------- Operations ---------- */

/** The session's provider cart, or null when there's none or it expired (the cookie is then cleared). */
export async function loadCart(req: NextApiRequest, res: NextApiResponse): Promise<{ session: Session; cart: FwCart } | null> {
  const session = readSession(req);
  if (!session) return null;
  try {
    return { session, cart: await getCart(session.cartId, session.currency) };
  } catch (err) {
    if (err instanceof FourthwallError && err.isNotFound) {
      clearSession(res);
      return null;
    }
    throw err;
  }
}

/** What the order webhook needs to credit the purchase to the shopper's analytics session:
    the GA client ID (from the `_ga` cookie, "GA1.1.<id>.<time>") and the site's ppid cookie.
    IDs only, never personal data; anything that doesn't look like an ID is dropped. */
function attributionFor(req: NextApiRequest): Record<string, string> {
  const cookies = parse(req.headers.cookie ?? "");
  const out: Record<string, string> = { source: "es_w_shop" };
  const ga = /^GA\d\.\d\.(\d+\.\d+)$/.exec(cookies._ga ?? "");
  if (ga) out.ga_client_id = ga[1];
  if (/^[A-Za-z0-9._-]{1,128}$/.test(cookies.ppid ?? "")) out.ppid = cookies.ppid;
  return out;
}

const quantityOf = (cart: FwCart, variantId: string) => cart.items.find((i) => i.variant.id === variantId)?.quantity ?? 0;

/** Adds `quantity` of a variant, capping the line at MAX_LINE_QUANTITY. Creates the cart on first add. */
export async function addItem(req: NextApiRequest, res: NextApiResponse, variantId: string, quantity: number): Promise<ShopCart> {
  const current = await loadCart(req, res);
  if (!current) {
    const qty = Math.min(quantity, MAX_LINE_QUANTITY);
    const cart = await createCart(DEFAULT_CURRENCY, [{ variantId, quantity: qty }], attributionFor(req));
    writeSession(res, { cartId: cart.id, currency: DEFAULT_CURRENCY });
    const fresh = await getCart(cart.id, DEFAULT_CURRENCY);
    return toShopCart(fresh, DEFAULT_CURRENCY, qty < quantity ? [`You can buy up to ${MAX_LINE_QUANTITY} of an item.`] : []);
  }
  const { session, cart } = current;
  const have = quantityOf(cart, variantId);
  const add = Math.min(quantity, MAX_LINE_QUANTITY - have);
  if (add <= 0) return toShopCart(cart, session.currency, [`You can buy up to ${MAX_LINE_QUANTITY} of an item.`]);
  await addToCart(session.cartId, session.currency, [{ variantId, quantity: add }]);
  const fresh = await getCart(session.cartId, session.currency);
  return toShopCart(fresh, session.currency, add < quantity ? [`You can buy up to ${MAX_LINE_QUANTITY} of an item.`] : []);
}

/** Sets a line to exactly `quantity` (0 removes it), then re-reads the cart to confirm. The
    provider's /change semantics aren't documented, so the result is verified, not assumed. */
export async function setItemQuantity(req: NextApiRequest, res: NextApiResponse, variantId: string, quantity: number): Promise<ShopCart> {
  const current = await loadCart(req, res);
  if (!current) throw new CartStateError("CART_NOT_FOUND", "Your cart has expired. Please add the item again.");
  const { session, cart } = current;
  if (!cart.items.some((i) => i.variant.id === variantId)) throw new CartStateError("LINE_NOT_FOUND", "That item is no longer in your cart.");

  if (quantity === 0) {
    await removeFromCart(session.cartId, session.currency, [{ variantId, quantity: quantityOf(cart, variantId) }]);
  } else {
    await changeCartQuantity(session.cartId, session.currency, [{ variantId, quantity }]);
  }
  const fresh = await getCart(session.cartId, session.currency);
  const got = quantityOf(fresh, variantId);
  const warnings = got !== quantity ? ["We couldn't update that quantity. Your cart shows what's saved now."] : [];
  return toShopCart(fresh, session.currency, warnings);
}

export class CartStateError extends Error {
  constructor(
    readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = "CartStateError";
  }
}

/* Typed server-side client for the Fourthwall Storefront API.

   Pinned against https://docs.fourthwall.com/openapi/storefront.json (OpenAPI 3.1, read
   2026-12-16): base https://storefront-api.fourthwall.com/v1, token as the `storefront_token`
   query parameter. The PRD's `/api/public/v1.0` prefix does not appear in the current spec,
   so it is not used. Server-only: never import from a component.

   Rules (PRD §12, §15):
   - The token travels in the query string, so URLs are never logged; errors carry the path only.
   - Reads (GET) retry twice on network errors / 429 / 5xx with jittered backoff, honouring Retry-After.
   - Cart mutations (POST) are never retried: an ambiguous outcome is resolved by re-reading the cart.
   - Every call has a timeout. Raw upstream bodies are never passed through to the browser. */

import { getShopConfig } from "./config";

/* ---------- Provider types (subset of the spec we use) ---------- */

export type FwMoney = { value: number; currency: string };
export type FwImage = { id: string; url: string; width: number; height: number; transformedUrl?: string };
export type FwStock = { type: "LIMITED"; inStock: number } | { type: "UNLIMITED" };

export type FwVariant = {
  id: string;
  name: string;
  sku?: string;
  unitPrice: FwMoney;
  compareAtPrice?: FwMoney | null;
  attributes: {
    description: string;
    color?: { name: string; swatch?: string | null } | null;
    size?: { name: string } | null;
  };
  stock: FwStock;
  images: FwImage[];
};

export type FwAdditionalInfo = { type: "MORE_DETAILS" | "SIZE_AND_FIT" | "GUARANTEE_AND_RETURNS"; title: string; bodyHtml: string };

export type FwProduct = {
  type: "PRODUCT";
  id: string;
  slug: string;
  name: string;
  description: string;
  state: { type: "AVAILABLE" | "SOLD_OUT" };
  access: { type: "PUBLIC" | "HIDDEN" | "PRIVATE" | "ARCHIVED" };
  images: FwImage[];
  variants: FwVariant[];
  additionalInformation?: FwAdditionalInfo[];
  createdAt: string;
};

/** Bundles are typed by the spec but not sold through this store yet: filtered out of listings. */
export type FwBundle = { type: "BUNDLE"; id: string; slug: string; name: string };

export type FwPaging = {
  pageNumber: number;
  pageSize: number;
  elementsSize: number;
  elementsTotal: number;
  totalPages: number;
  hasNextPage: boolean;
};

export type FwPage<T> = { results: T[]; paging: FwPaging };

export type FwCollection = { id: string; slug: string; name: string; description: string };

export type FwCartItem = {
  quantity: number;
  variant: FwVariant & { product: { id: string; name: string; slug: string } };
};
export type FwCart = { id: string; items: FwCartItem[]; metadata?: Record<string, string> };

export type FwCartRequest = { items: { variantId: string; quantity: number }[] };

/* ---------- Errors ---------- */

/** An error safe to reason about server-side. `code` is the provider's upper-snake code when
    it sent one (e.g. CART_NOT_FOUND, CART_QUANTITY_TOO_HIGH), else our own. */
export class FourthwallError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    readonly path: string,
    readonly details: Record<string, unknown> = {},
  ) {
    super(`Fourthwall ${status} ${code} on ${path}`);
    this.name = "FourthwallError";
  }
  get isNotFound() {
    return this.status === 404;
  }
}

/* ---------- Transport ---------- */

const TIMEOUT_MS = 8000;
const READ_RETRIES = 2;

type Query = Record<string, string | number | undefined>;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function backoff(attempt: number, retryAfter: string | null): number {
  const seconds = retryAfter ? Number(retryAfter) : NaN;
  if (Number.isFinite(seconds) && seconds >= 0) return Math.min(seconds * 1000, 5000);
  const base = 250 * 2 ** attempt;
  return base / 2 + Math.random() * (base / 2); // jitter
}

async function request<T>(method: "GET" | "POST", path: string, query: Query = {}, body?: unknown): Promise<T> {
  const { storefrontToken, baseUrl } = getShopConfig();
  const url = new URL(baseUrl + path);
  url.searchParams.set("storefront_token", storefrontToken);
  for (const [k, v] of Object.entries(query)) if (v !== undefined) url.searchParams.set(k, String(v));

  const retries = method === "GET" ? READ_RETRIES : 0;
  for (let attempt = 0; ; attempt++) {
    let res: Response;
    try {
      res = await fetch(url, {
        method,
        headers: { Accept: "application/json", ...(body ? { "Content-Type": "application/json" } : {}) },
        body: body ? JSON.stringify(body) : undefined,
        signal: AbortSignal.timeout(TIMEOUT_MS),
        cache: "no-store",
      });
    } catch (err) {
      if (attempt < retries) {
        await sleep(backoff(attempt, null));
        continue;
      }
      const timedOut = err instanceof Error && (err.name === "TimeoutError" || err.name === "AbortError");
      throw new FourthwallError(504, timedOut ? "UPSTREAM_TIMEOUT" : "UPSTREAM_UNREACHABLE", path);
    }

    if (res.ok) return (await res.json()) as T;

    if ((res.status === 429 || res.status >= 500) && attempt < retries) {
      await sleep(backoff(attempt, res.headers.get("retry-after")));
      continue;
    }

    let details: Record<string, unknown> = {};
    try {
      details = (await res.json()) as Record<string, unknown>;
    } catch {
      /* non-JSON error body */
    }
    const code = typeof details.code === "string" ? details.code : `HTTP_${res.status}`;
    throw new FourthwallError(res.status, code, path, details);
  }
}

const enc = encodeURIComponent;

/* ---------- Catalog ---------- */

export function listCollections(page = 0, size = 50) {
  return request<FwPage<FwCollection>>("GET", "/collections", { page, size });
}

export function getCollection(slug: string) {
  return request<FwCollection>("GET", `/collections/${enc(slug)}`);
}

/** `all` is the built-in collection holding every public product. */
export function getCollectionProducts(slug: string, currency: string, page = 0, size = 50) {
  return request<FwPage<FwProduct | FwBundle>>("GET", `/collections/${enc(slug)}/products`, { currency, page, size });
}

export function getProduct(slug: string, currency: string) {
  return request<FwProduct | FwBundle>("GET", `/products/${enc(slug)}`, { currency });
}

/* ---------- Cart ---------- */

/** `metadata` (max 10 keys, alphanumeric/underscore keys, 512 bytes a value) is carried onto the
    order and comes back in the ORDER_PLACED webhook (docs.fourthwall.com, create-cart). */
export function createCart(currency: string, items: FwCartRequest["items"] = [], metadata?: Record<string, string>) {
  return request<FwCart>("POST", "/carts", { currency }, metadata && Object.keys(metadata).length ? { items, metadata } : { items });
}

export function getCart(cartId: string, currency: string) {
  return request<FwCart>("GET", `/carts/${enc(cartId)}`, { currency });
}

export function addToCart(cartId: string, currency: string, items: FwCartRequest["items"]) {
  return request<FwCart>("POST", `/carts/${enc(cartId)}/add`, { currency }, { items });
}

/** The spec doesn't say whether `quantity` here is absolute or a delta: callers re-read the
    cart and verify (lib/w-shop/cart.ts). */
export function changeCartQuantity(cartId: string, currency: string, items: FwCartRequest["items"]) {
  return request<FwCart>("POST", `/carts/${enc(cartId)}/change`, { currency }, { items });
}

export function removeFromCart(cartId: string, currency: string, items: FwCartRequest["items"]) {
  return request<FwCart>("POST", `/carts/${enc(cartId)}/remove`, { currency }, { items });
}

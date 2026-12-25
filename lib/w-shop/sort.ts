/* Listing sort, shared by the server (first render) and the browser (re-sorting without a
   reload). Client-safe: no provider or server imports. */

import type { ShopProductSummary } from "./types";

export type SortKey = "featured" | "newest" | "price_asc" | "price_desc";
export const SORTS: { key: SortKey; label: string }[] = [
  { key: "featured", label: "Featured" },
  { key: "newest", label: "Newest" },
  { key: "price_asc", label: "Price: low to high" },
  { key: "price_desc", label: "Price: high to low" },
];

export function parseSort(value: unknown, fallback: SortKey = "featured"): SortKey {
  return SORTS.some((s) => s.key === value) ? (value as SortKey) : fallback;
}

/** Featured keeps the provider's order but puts sold-out items last. */
export function sortProducts(list: ShopProductSummary[], sort: SortKey): ShopProductSummary[] {
  const out = [...list];
  const price = (p: ShopProductSummary) => p.priceFrom?.amountMinor ?? Number.MAX_SAFE_INTEGER;
  if (sort === "newest") out.sort((a, b) => Date.parse(b.createdAt || "0") - Date.parse(a.createdAt || "0"));
  if (sort === "price_asc") out.sort((a, b) => price(a) - price(b));
  if (sort === "price_desc") out.sort((a, b) => price(b) - price(a));
  // Stable: available first, order otherwise kept.
  return out.sort((a, b) => Number(b.available) - Number(a.available));
}

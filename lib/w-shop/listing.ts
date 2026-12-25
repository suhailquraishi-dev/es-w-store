/* Listings for the home, category and search pages. Server-only.

   One catalog read per request (the `all` collection, every page), cached at the edge by the
   page (lib/w-shop/ssr.ts). Category pages use the Fourthwall collection with the same slug
   when the shop has one, else the name-keyword grouping in categories.ts. */

import { loadCollectionProducts, loadCollectionSlugs, summarize } from "./catalog";
import { categorize, getCategory, productType, SEARCH_SYNONYMS, type CategorySlug, CATEGORIES } from "./categories";
import type { ShopProduct, ShopProductSummary } from "./types";

export { SORTS, parseSort, sortProducts, type SortKey } from "./sort";

/** The catalog for one request. */
export type Storefront = { products: ShopProduct[]; collections: Map<string, string> };

export async function loadStorefront(currency: string): Promise<Storefront> {
  const [products, collections] = await Promise.all([loadCollectionProducts("all", currency), loadCollectionSlugs()]);
  return { products, collections };
}

/** Products for a category or any Fourthwall collection slug, or null when the slug is unknown. */
export async function productsForSlug(slug: string, store: Storefront, currency: string): Promise<{ title: string; description: string; products: ShopProduct[]; source: "collection" | "keywords" } | null> {
  const category = getCategory(slug);
  if (slug === "all") return { title: "Shop all", description: "Every Essentially W product in one place.", products: store.products, source: "collection" };
  if (store.collections.has(slug)) {
    const products = await loadCollectionProducts(slug, currency);
    return { title: category?.label ?? store.collections.get(slug)!, description: category?.description ?? "", products, source: "collection" };
  }
  if (!category) return null;
  const products = store.products.filter((p) => categorize(p.name) === category.slug);
  return { title: category.label, description: category.description, products, source: "keywords" };
}

/** Category tiles for the home page: only categories with at least one product. */
export async function categoryCounts(store: Storefront, currency: string): Promise<{ slug: CategorySlug; count: number }[]> {
  const counts = await Promise.all(
    CATEGORIES.map(async (c) => ({ slug: c.slug, count: (await productsForSlug(c.slug, store, currency))?.products.length ?? 0 })),
  );
  return counts.filter((c) => c.count > 0);
}

/* ---------- Search ---------- */

/** Damerau-free Levenshtein, capped: tolerates one typo in words of 4+ letters (PRD §7). */
function within1(a: string, b: string): boolean {
  if (a === b) return true;
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  let j = 0;
  let edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      i++;
      j++;
      continue;
    }
    if (++edits > 1) return false;
    if (a.length > b.length) i++;
    else if (b.length > a.length) j++;
    else {
      i++;
      j++;
    }
  }
  return edits + (a.length - i) + (b.length - j) <= 1;
}

const tokens = (s: string) =>
  s
    .toLowerCase()
    .replace(/[’']/g, "")
    .split(/[^a-z0-9-]+/)
    .filter(Boolean);

function expand(term: string): string[] {
  const group = SEARCH_SYNONYMS.find((g) => g.includes(term) || g.includes(term.replace(/s$/, "")));
  return group ? Array.from(new Set([term, ...group])) : [term];
}

/** Words every product here matches in spirit: ignored so "basketball cap" finds every cap. */
const STOPWORDS = new Set(["basketball", "wnba", "essentially", "w", "merch", "the", "a", "an", "and", "for", "of", "with"]);

/** How well one query term matches a product: 0 = no match. Exact title words rank first, then the product's
    category or type, then prefixes and one-typo matches, then synonyms (QA-009). */
function termScore(term: string, title: string[], kinds: string[]): number {
  const exact = (x: string, h: string) => h === x || h === `${x}s` || `${h}s` === x;
  const loose = (x: string, h: string) => h.startsWith(x) || (x.length >= 4 && h.length >= 4 && within1(h, x));
  if (title.some((h) => exact(term, h))) return 8;
  if (kinds.some((h) => exact(term, h))) return 6;
  if (title.some((h) => loose(term, h))) return 4;
  const synonyms = expand(term).filter((x) => x !== term);
  if (synonyms.some((x) => kinds.some((h) => exact(x, h)))) return 3;
  if (synonyms.some((x) => title.some((h) => exact(x, h)))) return 2;
  if (synonyms.some((x) => [...title, ...kinds].some((h) => loose(x, h)))) return 1;
  return 0;
}

/** Products matching every meaningful word of the query, best matches first (ties keep the shop's own order). */
export function searchProducts(products: ShopProduct[], query: string): ShopProduct[] {
  const all = tokens(query);
  const meaningful = all.filter((t) => !STOPWORDS.has(t));
  // "basketball" alone still searches for basketball.
  const terms = (meaningful.length ? meaningful : all).slice(0, 8);
  if (!terms.length) return [];
  return products
    .map((p, index) => {
      const cat = categorize(p.name);
      const type = productType(p.name);
      const title = tokens(p.name);
      const kinds = [...(cat ? [cat] : []), ...(type ? tokens(type) : [])];
      const scores = terms.map((t) => termScore(t, title, kinds));
      return { p, index, score: scores.every((s) => s > 0) ? scores.reduce((a, b) => a + b, 0) : 0 };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .map((r) => r.p);
}

/** Card data for a list. */
export const toSummaries = (products: ShopProduct[], now = Date.now()) => products.map((p) => summarize(p, now));

/* Catalog: provider products -> our normalized ShopProduct. Server-only.

   Only PUBLIC products of type PRODUCT reach the store: hidden, private and archived ones, and
   bundles (not supported yet), are filtered out here, so a cache or listing can't leak them. */

import { getCollectionProducts, getProduct, listCollections, FourthwallError, type FwImage, type FwProduct, type FwVariant, type FwBundle } from "./fourthwall";
import { money } from "./money";
import { sanitizeHtml } from "./sanitize";
import { productType } from "./categories";
import type { ShopImage, ShopInfoSection, ShopProduct, ShopProductSummary, ShopVariant, StockState, Money } from "./types";

/** Limited stock at or below this shows "Only N left" (a real count, never invented scarcity). */
const LOW_STOCK_AT = 5;
/** Upper bound on catalog pages walked per request, so a bad paging response can't loop. */
const MAX_PAGES = 20;

const isPublicProduct = (p: FwProduct | FwBundle): p is FwProduct => p.type === "PRODUCT" && (p as FwProduct).access?.type === "PUBLIC";

function image(img: FwImage, alt: string): ShopImage {
  return { url: img.transformedUrl || img.url, width: img.width, height: img.height, alt };
}

function stockOf(v: FwVariant): { stock: StockState; inStock: number | null } {
  if (v.stock.type === "UNLIMITED") return { stock: "in_stock", inStock: null };
  const n = Math.max(0, v.stock.inStock);
  return { stock: n === 0 ? "sold_out" : n <= LOW_STOCK_AT ? "low_stock" : "in_stock", inStock: n };
}

export function normalizeVariant(v: FwVariant, productName: string): ShopVariant {
  const price = money(v.unitPrice.value, v.unitPrice.currency);
  const compare = v.compareAtPrice ? money(v.compareAtPrice.value, v.compareAtPrice.currency) : null;
  const label = v.attributes?.description || v.name;
  return {
    id: v.id,
    name: v.name,
    label,
    size: v.attributes?.size?.name ?? null,
    color: v.attributes?.color ? { name: v.attributes.color.name, swatch: v.attributes.color.swatch ?? null } : null,
    price,
    // A compare-at price is shown only when it's really higher (PRD: no fabricated discounts).
    compareAt: compare && compare.currency === price.currency && compare.amountMinor > price.amountMinor ? compare : null,
    ...stockOf(v),
    images: (v.images ?? []).map((img, i, all) => image(img, all.length > 1 ? `${productName}, ${label}, photo ${i + 1} of ${all.length}` : `${productName}, ${label}`)),
  };
}

const INFO_KIND: Record<string, ShopInfoSection["kind"]> = {
  MORE_DETAILS: "details",
  SIZE_AND_FIT: "size_fit",
  GUARANTEE_AND_RETURNS: "returns",
};

function uniqueBy<T>(items: T[], key: (t: T) => string): T[] {
  const seen = new Set<string>();
  return items.filter((t) => {
    const k = key(t);
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

function lowest(variants: ShopVariant[]): Money | null {
  return variants.reduce<Money | null>((min, v) => (!min || v.price.amountMinor < min.amountMinor ? v.price : min), null);
}

export function normalizeProduct(p: FwProduct): ShopProduct {
  const variants = p.variants.map((v) => normalizeVariant(v, p.name));
  const priceFrom = lowest(variants);
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    descriptionHtml: sanitizeHtml(p.description),
    images: p.images.map((img, i, all) => image(img, all.length > 1 ? `${p.name}, photo ${i + 1} of ${all.length}` : p.name)),
    variants,
    available: p.state.type === "AVAILABLE" && variants.some((v) => v.stock !== "sold_out"),
    priceFrom,
    priceVaries: variants.some((v) => v.price.amountMinor !== priceFrom?.amountMinor),
    sizes: uniqueBy(variants.flatMap((v) => (v.size ? [v.size] : [])), (s) => s),
    colors: uniqueBy(variants.flatMap((v) => (v.color ? [v.color] : [])), (c) => c.name),
    info: (p.additionalInformation ?? [])
      .filter((s) => INFO_KIND[s.type])
      .map((s) => ({ kind: INFO_KIND[s.type], title: s.title, html: sanitizeHtml(s.bodyHtml) })),
    createdAt: p.createdAt ?? "",
  };
}

const NEW_FOR_MS = 30 * 24 * 60 * 60 * 1000;
/** Photos a card can flip through; more would only add page weight. */
const CARD_IMAGES = 5;

export function summarize(p: ShopProduct, now = Date.now()): ShopProductSummary {
  const cheapest = p.variants.reduce<ShopVariant | null>((min, v) => (!min || v.price.amountMinor < min.price.amountMinor ? v : min), null);
  const created = Date.parse(p.createdAt);
  // One variant's photos, never a mix: a product's own gallery holds every size and color (a mug's 11oz, 15oz and
  // 20oz shots side by side), so the card shows the photos of the variant its "From" price is for: the cheapest
  // in stock, else the cheapest with photos. The product gallery is the fallback when no variant has photos.
  const withPhotos = p.variants.filter((v) => v.images.length);
  const byPrice = (a: ShopVariant, b: ShopVariant) => a.price.amountMinor - b.price.amountMinor;
  const pick = withPhotos.filter((v) => v.stock !== "sold_out").sort(byPrice)[0] ?? withPhotos.sort(byPrice)[0];
  const gallery = pick ? pick.images : p.images;
  const first = gallery[0] ?? null;
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    available: p.available,
    priceFrom: p.priceFrom,
    priceVaries: p.priceVaries,
    createdAt: p.createdAt,
    image: first,
    images: gallery.slice(0, CARD_IMAGES),
    compareAt: cheapest?.compareAt ?? null,
    colorCount: p.colors.length,
    isNew: Number.isFinite(created) && now - created >= 0 && now - created < NEW_FOR_MS,
    swatches: p.colors.slice(0, 6),
    type: productType(p.name),
  };
}

/** Every public product in a collection (default: all), walking the provider's pages. */
export async function loadCollectionProducts(collectionSlug: string, currency: string): Promise<ShopProduct[]> {
  const products: ShopProduct[] = [];
  for (let page = 0; page < MAX_PAGES; page++) {
    const res = await getCollectionProducts(collectionSlug, currency, page, 50);
    products.push(...res.results.filter(isPublicProduct).map(normalizeProduct));
    if (!res.paging?.hasNextPage) break;
  }
  return products;
}

/** One public product, or null when it doesn't exist or isn't public. */
export async function loadProduct(slug: string, currency: string): Promise<ShopProduct | null> {
  try {
    const p = await getProduct(slug, currency);
    return isPublicProduct(p) ? normalizeProduct(p) : null;
  } catch (err) {
    if (err instanceof FourthwallError && err.isNotFound) return null;
    throw err;
  }
}

/** The shop's public collection slugs (built-in `all` included). */
export async function loadCollectionSlugs(): Promise<Map<string, string>> {
  const slugs = new Map<string, string>();
  for (let page = 0; page < MAX_PAGES; page++) {
    const res = await listCollections(page, 50);
    for (const c of res.results) slugs.set(c.slug, c.name);
    if (!res.paging?.hasNextPage) break;
  }
  return slugs;
}

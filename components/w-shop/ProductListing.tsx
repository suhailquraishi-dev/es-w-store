/* Listing body shared by the category and search pages (PRD §7).

   Layout (inspired by editorial streetwear shops, in the shop's own style): a compact header
   (title and sort; the live count is for screen readers only), a swipeable filter strip (product types found in this
   list, plus "On sale" and "In stock"), then a dense photo-led grid.

   Filters and sort live in the URL (?type=&sale=1&stock=1&sort=) so a filtered view can be
   shared. They apply in the browser with a shallow route change (no reload); the server renders
   the same view on first load because both read the same query. Collections open newest first;
   search opens in best-match order. */

import React, { useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import styles from "./shop.module.css";
import ProductCard from "./ProductCard";
import Dropdown from "./Dropdown";
import { ALL_PATH } from "./ShopLayout";
import { PRODUCT_TYPES } from "../../lib/w-shop/categories";
import { SORTS, parseSort, sortProducts, type SortKey } from "../../lib/w-shop/sort";
import type { ShopProductSummary } from "../../lib/w-shop/types";
import type { ShopTrack } from "./ShopAnalytics";

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export default function ProductListing({
  title,
  description,
  products,
  listName,
  featuredLabel = "Featured",
  defaultSort = "featured",
  hiddenFields = {},
  emptyText,
  showHeading = true,
  track,
}: {
  title: string;
  /** One line under the title. */
  description?: string;
  /** In featured (or relevance) order; the browser re-sorts and filters. */
  products: ShopProductSummary[];
  listName: string;
  /** What the default order is called: "Featured", or "Best match" for search. */
  featuredLabel?: string;
  /** The order with no ?sort= in the URL: newest first for collections, best match for search. */
  defaultSort?: SortKey;
  hiddenFields?: Record<string, string>;
  emptyText: string;
  /** Off when the page shows its own banner with the h1. */
  showHeading?: boolean;
  track: ShopTrack;
}) {
  const router = useRouter();
  const sort = parseSort(one(router.query.sort), defaultSort);
  const type = one(router.query.type);
  const sale = one(router.query.sale) === "1";
  const stock = one(router.query.stock) === "1";

  /** Types present in this list, with counts; shown only when there is more than one. */
  const types = useMemo(() => {
    const counts = new Map<string, number>();
    products.forEach((p) => p.type && counts.set(p.type, (counts.get(p.type) ?? 0) + 1));
    return PRODUCT_TYPES.filter((t) => counts.has(t.slug)).map((t) => ({ ...t, count: counts.get(t.slug)! }));
  }, [products]);
  const activeType = types.some((t) => t.slug === type) ? type : "";
  /** "In stock" only earns a chip when something is sold out. */
  const someSoldOut = products.some((p) => !p.available);
  const saleCount = useMemo(() => products.filter((p) => p.compareAt).length, [products]);

  const shown = useMemo(() => {
    const list = products.filter((p) => (!activeType || p.type === activeType) && (!sale || p.compareAt) && (!stock || p.available));
    return sortProducts(list, sort);
  }, [products, activeType, sale, stock, sort]);

  const filtered = Boolean(activeType || sale || stock);

  function setQuery(patch: Record<string, string | null>, event: string, params: Record<string, string>) {
    const query: Record<string, string | string[]> = {};
    Object.entries(router.query).forEach(([k, v]) => v !== undefined && (query[k] = v));
    Object.entries(patch).forEach(([k, v]) => (v ? (query[k] = v) : delete query[k]));
    track(event, { ...params, list: listName });
    router.replace({ pathname: router.pathname, query }, undefined, { shallow: true, scroll: false });
  }

  const onSelect = (p: ShopProductSummary, position: number) => track("SelectItem", { item_id: p.id, item_name: p.name, item_list_name: listName, index: String(position) });

  return (
    <div className={showHeading ? `${styles.container} ${styles.pageTop}` : `${styles.container} ${styles.listNoHead}`}>
      <div className={styles.listHead}>
        <div className={styles.listTitle}>
          {showHeading && <h1 className={styles.listH1}>{title}</h1>}
          {showHeading && description && <p className={styles.listDesc}>{description}</p>}
          {/* The live count is announced to screen readers only (no visible "32 products"). */}
          <p className={styles.srOnly} role="status">
            {shown.length} {shown.length === 1 ? "product" : "products"}
            {filtered && shown.length !== products.length ? ` of ${products.length}` : ""}
          </p>
        </div>
        {products.length > 0 && (
          <form method="get" className={styles.toolbar} onSubmit={(e) => e.preventDefault()}>
            {Object.entries(hiddenFields).map(([k, v]) => (
              <input key={k} type="hidden" name={k} value={v} />
            ))}
            <Dropdown
              name="sort"
              label="Sort by"
              value={sort}
              options={SORTS.map((o) => ({ value: o.key, label: o.key === "featured" ? featuredLabel : o.label }))}
              onChange={(v) => setQuery({ sort: v === defaultSort ? null : v }, "SortChange", { sort: v })}
            />
          </form>
        )}
      </div>

      {products.length > 0 && (types.length > 1 || saleCount > 0) && (
        <div className={styles.filterBar} role="group" aria-label="Filter products">
          {saleCount > 0 && (
            <button type="button" className={styles.filterChip} aria-pressed={sale} onClick={() => setQuery({ sale: sale ? null : "1" }, "FilterClick", { filter: "sale", value: sale ? "off" : "on" })}>
              On sale
              <span className={styles.filterCount}>{saleCount}</span>
            </button>
          )}
          {(someSoldOut || stock) && (
            <button type="button" className={styles.filterChip} aria-pressed={stock} onClick={() => setQuery({ stock: stock ? null : "1" }, "FilterClick", { filter: "stock", value: stock ? "off" : "on" })}>
              In stock
            </button>
          )}
          {types.length > 1 && (
            <>
              {(saleCount > 0 || someSoldOut) && <span className={styles.filterDivider} aria-hidden="true" />}
              <button type="button" className={styles.filterChip} aria-pressed={!activeType} onClick={() => setQuery({ type: null }, "FilterClick", { filter: "type", value: "all" })}>
                All
              </button>
              {types.map((t) => (
                <button
                  key={t.slug}
                  type="button"
                  className={styles.filterChip}
                  aria-pressed={activeType === t.slug}
                  onClick={() => setQuery({ type: activeType === t.slug ? null : t.slug }, "FilterClick", { filter: "type", value: t.slug })}
                >
                  {t.label}
                  <span className={styles.filterCount}>{t.count}</span>
                </button>
              ))}
            </>
          )}
        </div>
      )}

      <div className={styles.listBody}>
        {products.length === 0 ? (
          <div className={styles.empty}>
            <p>{emptyText}</p>
            <Link href={ALL_PATH} className={styles.btn} onClick={() => track("EmptyStateClick", { list: listName })}>
              Shop all products
            </Link>
          </div>
        ) : shown.length === 0 ? (
          <div className={styles.empty}>
            <p>No products match these filters.</p>
            <button type="button" className={styles.btn} onClick={() => setQuery({ type: null, sale: null, stock: null }, "FilterClear", {})}>
              Clear filters
            </button>
          </div>
        ) : (
          <ul className={styles.grid}>
            {shown.map((p, i) => (
              <li key={p.id}>
                <ProductCard product={p} position={i + 1} onSelect={onSelect} eager={i < 4} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

/* /w-shop/search/?q= — search by product name and category, with synonyms (hat/cap) and
   one-typo tolerance (lib/w-shop/listing.ts). Not indexed.
   Analytics per .claude/skills/analytics/analytics.md; no ads (declined). */

import React, { useCallback, useEffect } from "react";
import Head from "next/head";
import type { GetServerSideProps } from "next";
import styles from "../components/w-shop/shop.module.css";
import ShopLayout from "../components/w-shop/ShopLayout";
import ShopAnalytics, { EVENT_PREFIX, useShopPageEvents } from "../components/w-shop/ShopAnalytics";
import ProductListing from "../components/w-shop/ProductListing";
import gtagTrigger from "../utilities/events-trigger";
import { getHem } from "../utilities/hashed-email";
import type { ShopProductSummary } from "../lib/w-shop/types";

const PAGE_SLUG = "w-shop/search";

function getCookie(name: string): string {
  if (typeof document === "undefined") return "xxx";
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return parts.pop()?.split(";").shift() || "xxx";
  return "xxx";
}

type Props = { unavailable?: false; q: string; products: ShopProductSummary[]; sort: string } | { unavailable: true; q: string };

export default function WShopSearchPage(props: Props) {
  const track = useCallback((name: string, params: Record<string, string> = {}) => {
    gtagTrigger(`${EVENT_PREFIX}${name}`, { ...params, ppid: getCookie("ppid"), hashed_email: getHem() });
  }, []);
  useShopPageEvents(PAGE_SLUG, track);
  const results = props.unavailable ? 0 : props.products.length;
  useEffect(() => {
    if (props.q) track("Search", { search_term: props.q.slice(0, 100), result_count: String(results) });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [props.q]);

  return (
    <>
      <Head>
        <title>{props.q ? `Search: ${props.q} | Essentially W Shop` : "Search | Essentially W Shop"}</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="robots" content="noindex" />
      </Head>
      <ShopAnalytics pageSlug={PAGE_SLUG} track={track}>
        <ShopLayout current="search" track={track}>
          {props.unavailable ? (
            <div className={`${styles.container} ${styles.section}`}>
              <div className={`${styles.notice} ${styles.noticeError}`} role="status">
                <strong>The store is temporarily unavailable.</strong> Please check back shortly.
              </div>
            </div>
          ) : (
            <ProductListing
              title={props.q ? `Results for “${props.q}”` : "Search the shop"}
              products={props.products}
              listName="search"
              featuredLabel="Best match"
              hiddenFields={{ q: props.q }}
              emptyText={props.q ? `No products match “${props.q}”. Try “cap”, “hoodie” or “mug”.` : "Type what you're looking for in the search box above."}
              track={track}
            />
          )}
        </ShopLayout>
      </ShopAnalytics>
    </>
  );
}

export const getServerSideProps: GetServerSideProps<Props> = async (ctx) => {
  const { DEFAULT_CURRENCY } = await import("../lib/w-shop/config");
  const { cacheCatalog, unavailable } = await import("../lib/w-shop/ssr");
  const { loadStorefront, parseSort, searchProducts, sortProducts, toSummaries } = await import("../lib/w-shop/listing");
  const q = (typeof ctx.query.q === "string" ? ctx.query.q : "").trim().slice(0, 100);
  const sort = parseSort(ctx.query.sort);
  try {
    const store = await loadStorefront(DEFAULT_CURRENCY);
    const products = q ? sortProducts(toSummaries(searchProducts(store.products, q)), "featured") : [];
    cacheCatalog(ctx);
    return { props: { q, products, sort } };
  } catch (err) {
    return { props: { ...unavailable(ctx, err, "search").props, q } };
  }
};

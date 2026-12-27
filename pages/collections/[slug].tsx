/* /w-shop/collections/[slug]/ — a category (apparel, headwear, accessories, drinkware),
   "all", or any other Fourthwall collection slug. Sort is URL-backed (?sort=).
   Analytics per .claude/skills/analytics/analytics.md; no ads (declined). */

import React, { useCallback, useEffect } from "react";
import Head from "next/head";
import type { GetServerSideProps } from "next";
import styles from "../../components/w-shop/shop.module.css";
import ShopLayout from "../../components/w-shop/ShopLayout";
import ShopAnalytics, { EVENT_PREFIX, useShopPageEvents } from "../../components/w-shop/ShopAnalytics";
import ProductListing from "../../components/w-shop/ProductListing";
import gtagTrigger from "../../utilities/events-trigger";
import { getHem } from "../../utilities/hashed-email";
import type { ShopProductSummary } from "../../lib/w-shop/types";
import { SITE_URL } from "../../lib/w-shop/site";

function getCookie(name: string): string {
  if (typeof document === "undefined") return "xxx";
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return parts.pop()?.split(";").shift() || "xxx";
  return "xxx";
}

type Props =
  | { unavailable?: false; slug: string; title: string; description: string; products: ShopProductSummary[]; sort: string }
  | { unavailable: true; slug: string };

export default function WShopCollectionPage(props: Props) {
  const pageSlug = `w-shop/collections/${props.slug}`;
  const track = useCallback((name: string, params: Record<string, string> = {}) => {
    gtagTrigger(`${EVENT_PREFIX}${name}`, { ...params, ppid: getCookie("ppid"), hashed_email: getHem() });
  }, []);
  useShopPageEvents(pageSlug, track, { collection: props.slug });
  const count = props.unavailable ? 0 : props.products.length;
  useEffect(() => {
    if (count) track("ViewItemList", { item_list_name: props.slug, item_count: String(count) });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [props.slug]);

  const canonical = `${SITE_URL}/collections/${props.slug}/`;
  const title = props.unavailable ? "Shop" : props.title;

  return (
    <>
      <Head>
        <title>{`${title} | Essentially W Shop`}</title>
        {!props.unavailable && props.description && <meta name="description" content={props.description} />}
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="canonical" href={canonical} />
        {props.unavailable && <meta name="robots" content="noindex" />}
      </Head>
      <ShopAnalytics pageSlug={pageSlug} track={track}>
        <ShopLayout current="collection" category={props.slug} track={track}>
          {props.unavailable ? (
            <div className={`${styles.container} ${styles.section}`}>
              <div className={`${styles.notice} ${styles.noticeError}`} role="status">
                <strong>The store is temporarily unavailable.</strong> Please check back shortly.
              </div>
            </div>
          ) : (
            <ProductListing
              title={props.title}
              description={props.description}
              defaultSort="newest"
              products={props.products}
              listName={props.slug}
              emptyText="Nothing here yet. New merchandise is on the way."
              track={track}
            />
          )}
        </ShopLayout>
      </ShopAnalytics>
    </>
  );
}

export const getServerSideProps: GetServerSideProps<Props> = async (ctx) => {
  const { DEFAULT_CURRENCY } = await import("../../lib/w-shop/config");
  const { cacheCatalog, unavailable } = await import("../../lib/w-shop/ssr");
  const { loadStorefront, productsForSlug, parseSort, sortProducts, toSummaries } = await import("../../lib/w-shop/listing");
  const slug = String(ctx.params?.slug ?? "").toLowerCase();
  if (!/^[a-z0-9][a-z0-9-]{0,99}$/.test(slug)) return { notFound: true };
  const sort = parseSort(ctx.query.sort);
  try {
    const store = await loadStorefront(DEFAULT_CURRENCY);
    const found = await productsForSlug(slug, store, DEFAULT_CURRENCY);
    if (!found) return { notFound: true };
    cacheCatalog(ctx);
    return { props: { slug, title: found.title, description: found.description, products: sortProducts(toSummaries(found.products), "featured"), sort } };
  } catch (err) {
    const res = unavailable(ctx, err, "collection");
    return { props: { ...res.props, slug } };
  }
};

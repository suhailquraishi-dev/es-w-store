/* Essentially W merch store home: announcement bar, hero, the lineup, shop by category, newsletter, footer (Figma 3506:7552).

   Live Fourthwall data only. Category tiles show real counts and hide empty categories. The lineup comes from a
   "staff-picks" collection when the shop has one, else the first products in the shop's own order, leaving out the
   featured collection (lib/w-shop/featured.ts), which has its own page and links. No ads (declined). */

import React, { useCallback, useEffect } from "react";
import Head from "next/head";
import Link from "next/link";
import type { GetServerSideProps } from "next";
import styles from "../components/w-shop/shop.module.css";
import ShopLayout, { ALL_PATH, categoryPath } from "../components/w-shop/ShopLayout";
import ShopAnalytics, { EVENT_PREFIX, useShopPageEvents } from "../components/w-shop/ShopAnalytics";
import ProductCard from "../components/w-shop/ProductCard";
import gtagTrigger from "../utilities/events-trigger";
import { getHem } from "../utilities/hashed-email";
import { getCategory } from "../lib/w-shop/categories";
import type { ShopProductSummary } from "../lib/w-shop/types";
import ArrowIcon from "../components/icons/w-shop/icon-arrow";
import { FEATURED } from "../lib/w-shop/featured";
import { SITE_URL } from "../lib/w-shop/site";

const PAGE_SLUG = "w-shop";
const CANONICAL = `${SITE_URL}/`;
const STAFF_PICKS = 8;
const HERO_IMAGE = "/w-shop/hero-crewneck.webp";

function getCookie(name: string): string {
  if (typeof document === "undefined") return "xxx";
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return parts.pop()?.split(";").shift() || "xxx";
  return "xxx";
}

type Tile = { slug: string; count: number };
type Props = { unavailable?: false; tiles: Tile[]; picks: ShopProductSummary[] } | { unavailable: true };

function ArrowLink({ href, label, onClick }: { href: string; label: string; onClick: () => void }) {
  return (
    <Link href={href} className={styles.linkArrow} onClick={onClick}>
      {label}
      <ArrowIcon width={18} height={18} />
    </Link>
  );
}

export default function WShopHome(props: Props) {
  /* Every GA event: ppid + hashed_email. */
  const track = useCallback((name: string, params: Record<string, string> = {}) => {
    gtagTrigger(`${EVENT_PREFIX}${name}`, { ...params, ppid: getCookie("ppid"), hashed_email: getHem() });
  }, []);

  const picks = props.unavailable ? [] : props.picks;
  useShopPageEvents(PAGE_SLUG, track, { item_count: String(picks.length) });
  useEffect(() => {
    if (picks.length) track("ViewItemList", { item_list_name: "staff_picks", item_count: String(picks.length) });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [track]);

  const onSelect = (p: ShopProductSummary, position: number) =>
    track("SelectItem", { item_id: p.id, item_name: p.name, item_list_name: "staff_picks", index: String(position) });

  return (
    <>
      <Head>
        <title>Essentially W Shop | Women's Basketball Tees, Hoodies &amp; Caps</title>
        <meta name="description" content="Tees, hoodies, caps and mugs for women's basketball fans. Shop official Essentially W merch with secure guest checkout." />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="canonical" href={CANONICAL} />
        <meta property="og:title" content="Essentially W Shop" />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={CANONICAL} />
        <link rel="preload" as="image" href={HERO_IMAGE} />
        {props.unavailable && <meta name="robots" content="noindex" />}
      </Head>
      <ShopAnalytics pageSlug={PAGE_SLUG} track={track}>
        <ShopLayout current="home" track={track}>
          {/* Hero */}
          <section className={styles.hero} aria-labelledby="hero-title">
            <div className={styles.container}>
              <div className={styles.heroCard}>
                <div className={styles.heroCopy}>
                  <h1 id="hero-title" className={styles.heroTitle}>
                    <span>Wear your</span> <span className={styles.heroTitleB}>obsession</span>
                  </h1>
                  <p className={styles.heroText}>Tees, hoodies, caps and mugs for fans who plan their week around tip-off.</p>
                  <Link href={ALL_PATH} className={styles.btn} onClick={() => track("HeroCtaClick", { event_label: "shop_all" })}>
                    Shop all merch
                    <ArrowIcon width={18} height={18} style={{ transform: "rotate(-45deg)" }} />
                  </Link>
                </div>
                <div className={styles.heroPhoto}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={HERO_IMAGE} alt="White Get Your Shots Up crewneck with a basketball court print" width={960} height={1280} decoding="async" {...{ fetchpriority: "high" }} />
                </div>
              </div>
            </div>
          </section>

          {props.unavailable ? (
            <div className={`${styles.container} ${styles.section}`}>
              <div className={`${styles.notice} ${styles.noticeError}`} role="status">
                <strong>The store is temporarily unavailable.</strong> Please check back shortly.
              </div>
            </div>
          ) : (
            <>
              {/* The lineup */}
              <section id="staff-picks" className={`${styles.section}`} aria-labelledby="picks-title" style={{ scrollMarginTop: 16 }}>
                <div className={styles.container}>
                  <div className={styles.sectionHead}>
                    <div>
                      <h2 id="picks-title" className={styles.sectionTitle}>
                        The starting lineup
                      </h2>
                    </div>
                    <ArrowLink href={ALL_PATH} label="Shop all" onClick={() => track("SectionLinkClick", { section: "staff_picks" })} />
                  </div>
                  {picks.length === 0 ? (
                    <div className={styles.notice} role="status">
                      New merchandise is on the way. Please check back soon.
                    </div>
                  ) : (
                    <ul className={styles.grid}>
                      {picks.map((p, i) => (
                        <li key={p.id}>
                          <ProductCard product={p} position={i + 1} onSelect={onSelect} />
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </section>

              {/* Shop by category */}
              {props.tiles.length > 0 && (
                <section className={styles.section} aria-labelledby="cat-title">
                  <div className={styles.container}>
                    <div className={styles.sectionHead}>
                      <h2 id="cat-title" className={styles.sectionTitle}>
                        Shop by category
                      </h2>
                      <ArrowLink href={ALL_PATH} label="Shop all" onClick={() => track("SectionLinkClick", { section: "categories" })} />
                    </div>
                    <ul className={styles.tiles}>
                      {props.tiles.map((t) => {
                        const c = getCategory(t.slug)!;
                        return (
                          <li key={t.slug}>
                            <Link href={categoryPath(t.slug)} className={styles.tile} onClick={() => track("CategoryTileClick", { category: t.slug })}>
                              <div className={styles.tileMedia}>
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={c.image.src} alt="" width={c.image.width} height={c.image.height} loading="lazy" decoding="async" />
                              </div>
                              <span className={styles.tileLabel}>
                                <span className={styles.tileName}>{c.label}</span>
                                <span className={styles.tileCount}>
                                  {t.count} {t.count === 1 ? "item" : "items"}
                                </span>
                              </span>
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </section>
              )}

            </>
          )}
        </ShopLayout>
      </ShopAnalytics>
    </>
  );
}

export const getServerSideProps: GetServerSideProps<Props> = async (ctx) => {
  const { DEFAULT_CURRENCY } = await import("../lib/w-shop/config");
  const { cacheCatalog, unavailable } = await import("../lib/w-shop/ssr");
  const { loadStorefront, categoryCounts, productsForSlug, sortProducts, toSummaries } = await import("../lib/w-shop/listing");
  try {
    const store = await loadStorefront(DEFAULT_CURRENCY);
    const hasPicks = store.collections.has("staff-picks");
    const [tiles, picksSource, featured] = await Promise.all([
      categoryCounts(store, DEFAULT_CURRENCY),
      hasPicks ? productsForSlug("staff-picks", store, DEFAULT_CURRENCY).then((r) => r?.products ?? store.products) : Promise.resolve(store.products),
      store.collections.has(FEATURED.slug) ? productsForSlug(FEATURED.slug, store, DEFAULT_CURRENCY).then((r) => r?.products ?? []) : Promise.resolve([]),
    ]);
    const featuredIds = new Set(featured.map((p) => p.id));
    const picks = sortProducts(toSummaries(picksSource, Date.now()), "featured")
      .filter((p) => !featuredIds.has(p.id))
      .slice(0, STAFF_PICKS);
    cacheCatalog(ctx);
    return { props: { tiles, picks } };
  } catch (err) {
    return unavailable(ctx, err, "home");
  }
};

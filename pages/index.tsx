/* Essentially W merch store home: announcement bar, hero, featured collection, shop by category, the lineup, newsletter,
   footer. Look and feel from the "Essentially W" page of the ES design file (merch newsletter 1517:3914 and 1955:1542).

   Live Fourthwall data only. The orange band is the featured collection (lib/w-shop/featured.ts) in a horizontal
   scroller, left out when the shop has no such collection. Category tiles show real counts and hide empty categories. The
   lineup comes from a "staff-picks" collection when the shop has one, else the first products in the shop's own order,
   leaving out the featured ones so nothing shows twice. No ads (declined). */

import React, { useCallback, useEffect, useRef, useState } from "react";
import Head from "next/head";
import Link from "next/link";
import type { GetServerSideProps } from "next";
import styles from "../components/w-shop/shop.module.css";
import ShopLayout, { ALL_PATH, FEATURED_PATH, categoryPath } from "../components/w-shop/ShopLayout";
import ShopAnalytics, { EVENT_PREFIX, useShopPageEvents } from "../components/w-shop/ShopAnalytics";
import ProductCard from "../components/w-shop/ProductCard";
import HeroCarousel, { type HeroSlide } from "../components/w-shop/HeroCarousel";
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
/** Most products the featured scroller carries (the full set is on its collection page). */
const SPECIALS = 24;
/** Hero carousel: product cut-outs from the ES design file, each paired with the live product it shows. `color` is the
    variant in the picture, so the card's price and photo match it. A product that isn't available is skipped. */
const HERO_SLIDES: { slug: string; image: string; alt: string; color?: string; size: { w: number; h: number } }[] = [
  { slug: "certified-baller-cap", color: "Black", image: "/w-shop/hero-cap.webp", alt: "Black Certified Baller Cap with six orange basketballs", size: { w: 1100, h: 1067 } },
  { slug: "daily-basketball-hoodie", color: "Black", image: "/w-shop/hero-hoodie.webp", alt: "Black Daily Basketball Hoodie reading We Only Breathe Basketball", size: { w: 1044, h: 1200 } },
  { slug: "the-crown-tee-classic", color: "Ecru", image: "/w-shop/hero-crown-tee.webp", alt: "Ecru Crown Tee with a player reading a newspaper on a throne", size: { w: 1100, h: 1087 } },
  { slug: "certified-baller-tee-classic", color: "Butter", image: "/w-shop/hero-baller-tee.webp", alt: "Butter Certified Baller Tee with a diving player", size: { w: 1100, h: 1002 } },
];

function getCookie(name: string): string {
  if (typeof document === "undefined") return "xxx";
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return parts.pop()?.split(";").shift() || "xxx";
  return "xxx";
}

/** Featured collection scroller: 4 cards in view (a 2 × 2 block on phones), native horizontal scroll with snap.
    Desktop arrows page by one screenful of cards and hide at either end; touch swipes. No scrollbar. */
function SpecialsRail({ products, onSelect, onScrollNav }: { products: ShopProductSummary[]; onSelect: (p: ShopProductSummary, position: number) => void; onScrollNav: (direction: "prev" | "next") => void }) {
  const listRef = useRef<HTMLUListElement>(null);
  const [edges, setEdges] = useState({ start: true, end: products.length <= 4 });
  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    const sync = () => setEdges({ start: el.scrollLeft <= 4, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4 });
    sync();
    el.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    return () => {
      el.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
    };
  }, []);
  const page = (direction: "prev" | "next") => {
    const el = listRef.current;
    const card = el?.querySelector("li");
    if (!el || !card) return;
    const step = card.getBoundingClientRect().width + parseFloat(getComputedStyle(el).columnGap || "0");
    const visible = Math.max(1, Math.floor((el.clientWidth + 1) / step));
    el.scrollBy({ left: (direction === "next" ? 1 : -1) * step * visible, behavior: "smooth" });
    onScrollNav(direction);
  };
  return (
    <div className={styles.specialsRail}>
      <ul ref={listRef} className={styles.specialsList} aria-label={FEATURED.label}>
        {products.map((p, i) => (
          <li key={p.id}>
            <ProductCard product={p} position={i + 1} onSelect={onSelect} />
          </li>
        ))}
      </ul>
      <button type="button" className={`${styles.railArrow} ${styles.railArrowPrev}`} onClick={() => page("prev")} disabled={edges.start} aria-label={`Previous ${FEATURED.label} products`}>
        <ArrowIcon width={20} height={20} />
      </button>
      <button type="button" className={`${styles.railArrow} ${styles.railArrowNext}`} onClick={() => page("next")} disabled={edges.end} aria-label={`More ${FEATURED.label} products`}>
        <ArrowIcon width={20} height={20} />
      </button>
    </div>
  );
}

type Tile = { slug: string; count: number };
type Props =
  | { unavailable?: false; tiles: Tile[]; picks: ShopProductSummary[]; specials: ShopProductSummary[]; heroSlides: HeroSlide[] }
  | { unavailable: true };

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
  // Without live data the hero still shows its photos (no cards).
  const heroSlides: HeroSlide[] = props.unavailable ? HERO_SLIDES.map(({ color: _c, ...s }) => ({ ...s, key: s.slug, product: null })) : props.heroSlides;
  useShopPageEvents(PAGE_SLUG, track, { item_count: String(picks.length) });
  useEffect(() => {
    if (picks.length) track("ViewItemList", { item_list_name: "staff_picks", item_count: String(picks.length) });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [track]);

  const onSelect = (p: ShopProductSummary, position: number) =>
    track("SelectItem", { item_id: p.id, item_name: p.name, item_list_name: "staff_picks", index: String(position) });
  const onSelectSpecial = (p: ShopProductSummary, position: number) =>
    track("SelectItem", { item_id: p.id, item_name: p.name, item_list_name: FEATURED.slug, index: String(position) });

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
        {heroSlides[0] && <link rel="preload" as="image" href={heroSlides[0].image} />}
        {props.unavailable && <meta name="robots" content="noindex" />}
      </Head>
      <ShopAnalytics pageSlug={PAGE_SLUG} track={track}>
        <ShopLayout current="home" track={track}>
          {/* Hero */}
          <section className={styles.hero} aria-labelledby="hero-title">
            <HeroCarousel slides={heroSlides} track={track} />
            <div className={styles.container}>
              <div className={styles.heroCopy}>
                <h1 id="hero-title" className={styles.heroTitle}>
                  <span>Wear your</span> <span className={styles.heroTitleB}>obsession</span>
                </h1>
                <p className={styles.heroText}>Tees, hoodies, caps and mugs for fans who plan their week around tip-off.</p>
                <div className={styles.heroActions}>
                  <Link href={ALL_PATH} className={styles.btn} onClick={() => track("HeroCtaClick", { event_label: "shop_all" })}>
                    Shop all merch
                    <ArrowIcon className={styles.heroCtaArrow} width={18} height={18} />
                  </Link>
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
              {/* Featured collection (orange band) */}
              {props.specials.length > 0 && (
                <section className={styles.specials} aria-labelledby="specials-title">
                  <div className={`${styles.container} ${styles.specialsBody}`}>
                    <div className={styles.specialsHead}>
                      <h2 id="specials-title" className={styles.specialsTitle}>
                        {FEATURED.label}
                      </h2>
                      <p className={styles.specialsText}>{FEATURED.text}</p>
                    </div>
                    <SpecialsRail
                      products={props.specials}
                      onSelect={onSelectSpecial}
                      onScrollNav={(direction) => track("SectionScroll", { section: FEATURED.slug, direction })}
                    />
                    <div className={styles.specialsFoot}>
                      <Link href={FEATURED_PATH} className={styles.specialsCta} onClick={() => track("SectionLinkClick", { section: FEATURED.slug })}>
                        View full collection
                        <ArrowIcon width={16} height={16} style={{ transform: "rotate(-45deg)" }} />
                      </Link>
                    </div>
                  </div>
                </section>
              )}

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

              {/* The lineup */}
              <section id="staff-picks" className={`${styles.section} ${styles.sectionAlt}`} aria-labelledby="picks-title" style={{ scrollMarginTop: 16 }}>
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
    const now = Date.now();
    const [tiles, picksSource, specialsSource] = await Promise.all([
      categoryCounts(store, DEFAULT_CURRENCY),
      hasPicks ? productsForSlug("staff-picks", store, DEFAULT_CURRENCY).then((r) => r?.products ?? store.products) : Promise.resolve(store.products),
      store.collections.has(FEATURED.slug) ? productsForSlug(FEATURED.slug, store, DEFAULT_CURRENCY).then((r) => r?.products ?? []) : Promise.resolve([]),
    ]);
    const specials = sortProducts(toSummaries(specialsSource, now), "featured").slice(0, SPECIALS);
    // The lineup: a merch-curated "staff-picks" collection when the shop has one, otherwise the shop's own order; never a
    // product already in the featured band.
    const featuredIds = new Set(specials.map((p) => p.id));
    const picks = sortProducts(toSummaries(picksSource, now), "featured")
      .filter((p) => !featuredIds.has(p.id))
      .slice(0, STAFF_PICKS);
    // Hero carousel: each slide's product from the live catalog (its card shows that product's own photo, price and
    // saving, matching the hero photo). A product that isn't available is left out of the loop.
    const heroSlides: HeroSlide[] = HERO_SLIDES.flatMap((s) => {
      const p = store.products.find((x) => x.slug === s.slug && x.available);
      if (!p) return [];
      const { color, ...slide } = s;
      const summary = toSummaries([p], now)[0];
      // The variant in the photo, with its own photo and price (QA-004); the product's default otherwise.
      const v = color ? p.variants.find((x) => x.color?.name === color && x.stock !== "sold_out" && x.images.length) : undefined;
      const product = v ? { ...summary, image: v.images[0], images: v.images.slice(0, 5), priceFrom: v.price, priceVaries: false, compareAt: v.compareAt } : summary;
      return [{ ...slide, key: s.slug, product }];
    });
    cacheCatalog(ctx);
    return { props: { tiles, picks, specials, heroSlides } };
  } catch (err) {
    return unavailable(ctx, err, "home");
  }
};

/* /w-shop/products/[slug]/ — product detail (PRD §8).

   Layout: one large photo with thumbnails (desktop) or a swipe strip (mobile) beside a sticky buy column: title, price,
   colors, a size grid, quantity + Add to Cart, a trust strip and collapsible details. Any photo opens the enlarged view
   in a native modal <dialog>. Add to Cart opens the cart drawer, which confirms it on every screen size. Unavailable
   combinations are disabled. The first available color is chosen on arrival, because its photos are the ones on show;
   a size is never pre-chosen when there is more than one. Prices and stock are the provider's; Product JSON-LD mirrors them exactly.
   Analytics per .claude/skills/analytics/analytics.md; no ads (declined). */

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Head from "next/head";
import Link from "next/link";
import type { GetServerSideProps } from "next";
import styles from "../../components/w-shop/shop.module.css";
import ShopLayout, { ALL_PATH, categoryPath } from "../../components/w-shop/ShopLayout";
import ShopAnalytics, { EVENT_PREFIX, useShopPageEvents } from "../../components/w-shop/ShopAnalytics";
import ProductCard, { Price } from "../../components/w-shop/ProductCard";
import SizeGuide, { sizeGuideFor } from "../../components/w-shop/SizeGuide";
import { useCart, ShopApiError } from "../../components/w-shop/CartContext";
import gtagTrigger from "../../utilities/events-trigger";
import { getHem } from "../../utilities/hashed-email";
import { formatMoney, toMajorString } from "../../lib/w-shop/money";
import { SHOP_LINKS } from "../../lib/w-shop/links";
import { MAX_CART_LINE_QUANTITY } from "../../lib/w-shop/limits";
import { categorize, getCategory } from "../../lib/w-shop/categories";
import type { ShopImage, ShopProduct, ShopProductSummary, ShopVariant } from "../../lib/w-shop/types";
import ArrowIcon from "../../components/icons/w-shop/icon-arrow";
import GuestIcon from "../../components/icons/w-shop/icon-guest";
import SecureIcon from "../../components/icons/w-shop/icon-secure";
import SupportIcon from "../../components/icons/w-shop/icon-support";
import { SITE_URL } from "../../lib/w-shop/site";

const MAX_QTY = MAX_CART_LINE_QUANTITY;

function getCookie(name: string): string {
  if (typeof document === "undefined") return "xxx";
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return parts.pop()?.split(";").shift() || "xxx";
  return "xxx";
}

type Props = { unavailable?: false; product: ShopProduct; related: ShopProductSummary[] } | { unavailable: true };

const RELATED_COUNT = 8;
type Track = (name: string, params?: Record<string, string>) => void;

const inStock = (v: ShopVariant) => v.stock !== "sold_out";

/** What the gallery shows: the photos for the current choice, and how to name them. */
type Look = { images: ShopImage[]; label: string };

/* ---------- Gallery ---------- */

/* One horizontal strip of the chosen color's photos at every size. Phones swipe it, with a counter; desktop shows one
   photo at a time with thumbnails and arrows. Any photo opens the enlarged view (native modal <dialog>). */
function Gallery({ product, look, track }: { product: ShopProduct; look: Look; track: Track }) {
  // The chosen variant's or color's images; without any, the first in-stock variant's (one color, not
  // every color at once); the product's own images as a last resort. Duplicates removed.
  const fallback = product.variants.find((v) => v.stock !== "sold_out" && v.images.length) ?? product.variants.find((v) => v.images.length);
  const source = look.images.length ? look.images : fallback?.images.length ? fallback.images : product.images;
  const images = source.filter((img, i, all) => all.findIndex((x) => x.url === img.url) === i);
  /* Distinct, accurate names per photo (QA-012). The provider has no per-image descriptions and the angles aren't
     verified, so each photo is named by product, the chosen option and its position, never by a guessed view. */
  const subject = look.label ? `${product.name}, ${look.label}` : product.name;
  const photoName = (i: number) => (images.length > 1 ? `${subject}, photo ${i + 1} of ${images.length}` : subject);
  const [zoom, setZoom] = useState(0);
  const [slide, setSlide] = useState(0);
  const strip = useRef<HTMLUListElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    setSlide(0);
    strip.current?.scrollTo({ left: 0 });
  }, [images[0]?.url]);

  function show(i: number) {
    const el = strip.current;
    const target = el?.children[i] as HTMLElement | undefined;
    if (!el || !target) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: target.offsetLeft - (el.firstElementChild as HTMLElement).offsetLeft, behavior: still ? "auto" : "smooth" });
    track("GalleryStep", { item_id: product.id, index: String(i + 1) });
  }

  function onStripScroll() {
    const el = strip.current;
    const first = el?.firstElementChild as HTMLElement | null;
    if (!el || !first) return;
    setSlide(Math.min(images.length - 1, Math.round(el.scrollLeft / (first.offsetWidth + 8))));
  }

  function open(i: number) {
    setZoom(i);
    track("ImageZoom", { item_id: product.id, index: String(i + 1) });
    dialog.current?.showModal();
  }

  function step(delta: number) {
    setZoom((z) => (z + delta + images.length) % images.length);
    track("ImageZoomStep", { item_id: product.id, direction: delta > 0 ? "next" : "prev" });
  }

  if (!images.length) {
    return (
      <div className={styles.gallery}>
        <div className={`${styles.galleryItem} ${styles.galleryEmpty}`}>
          <span className={styles.noImage}>Image coming soon</span>
        </div>
      </div>
    );
  }

  const current = images[Math.min(zoom, images.length - 1)];
  return (
    <div className={`${styles.gallery} ${images.length > 1 ? styles.galleryMany : ""}`}>
      {images.length > 1 && (
        <div className={styles.thumbs} role="group" aria-label="Choose a photo">
          {images.map((img, i) => (
            <button key={img.url} type="button" className={styles.thumb} aria-label={`Show ${photoName(i)}`} aria-current={i === slide || undefined} onClick={() => show(i)}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img.url} alt="" width={img.width} height={img.height} loading="lazy" />
            </button>
          ))}
        </div>
      )}
      <div className={styles.stage}>
      <ul ref={strip} className={`${styles.galleryGrid} ${images.length === 1 ? styles.gallerySingle : ""}`} aria-label="Product images" onScroll={onStripScroll}>
        {images.map((img, i) => (
          <li key={img.url}>
            <button type="button" className={styles.galleryItem} aria-label={`Enlarge ${photoName(i)}`} onClick={() => open(i)}>
              {/* The button's name describes the photo, so the image itself is not announced twice. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img.url} alt="" width={img.width} height={img.height} loading={i < 2 ? "eager" : "lazy"} {...(i === 0 ? { fetchpriority: "high" } : {})} />
            </button>
          </li>
        ))}
      </ul>
      {images.length > 1 && (
        <>
          <button type="button" className={`${styles.railArrow} ${styles.railArrowPrev}`} disabled={slide === 0} onClick={() => show(slide - 1)} aria-label="Previous photo">
            <ArrowIcon width={20} height={20} />
          </button>
          <button type="button" className={`${styles.railArrow} ${styles.railArrowNext}`} disabled={slide === images.length - 1} onClick={() => show(slide + 1)} aria-label="Next photo">
            <ArrowIcon width={20} height={20} />
          </button>
        </>
      )}
      </div>
      {images.length > 1 && (
        <p className={styles.galleryCount} aria-hidden="true">
          {slide + 1} / {images.length}
        </p>
      )}
      {/* Native modal dialog: traps focus, closes on Escape, returns focus to the opener. */}
      <dialog ref={dialog} data-lenis-prevent className={styles.dialog} aria-label={`${product.name}, enlarged image`} onClick={(e) => e.target === dialog.current && dialog.current?.close()}>
        <div className={styles.dialogInner}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={current.url} alt={photoName(Math.min(zoom, images.length - 1))} />
          {images.length > 1 && (
            <div className={styles.dialogNav}>
              <button type="button" className={`${styles.btn} ${styles.btnGhost}`} onClick={() => step(-1)} aria-label="Previous image">
                <ArrowIcon width={18} height={18} style={{ transform: "rotate(180deg)" }} />
              </button>
              <span>
                {zoom + 1} / {images.length}
              </span>
              <button type="button" className={`${styles.btn} ${styles.btnGhost}`} onClick={() => step(1)} aria-label="Next image">
                <ArrowIcon width={18} height={18} />
              </button>
            </div>
          )}
          <button
            type="button"
            className={`${styles.btn} ${styles.dialogClose}`}
            onClick={() => {
              track("ImageZoomClose", { item_id: product.id });
              dialog.current?.close();
            }}
          >
            Close
          </button>
        </div>
      </dialog>
    </div>
  );
}

/* ---------- Buy box ---------- */

function percentOff(price: ShopVariant["price"], compareAt: ShopVariant["compareAt"]): number {
  if (!compareAt || compareAt.amountMinor <= price.amountMinor) return 0;
  return Math.round((1 - price.amountMinor / compareAt.amountMinor) * 100);
}

function BuyBox({ product, track, onLook }: { product: ShopProduct; track: Track; onLook: (l: Look) => void }) {
  const { add, busy, setDrawer } = useCart();
  const single = product.variants.length === 1 ? product.variants[0] : null;
  const hasSize = product.sizes.length > 0;
  const hasColor = product.colors.length > 0;
  /* Variants with neither attribute but more than one option: choose by label. */
  const byLabel = !hasSize && !hasColor && product.variants.length > 1;

  const [size, setSize] = useState<string | null>(product.sizes.length === 1 ? product.sizes[0] : null);
  const [color, setColor] = useState<string | null>(
    () => (product.colors.find((c) => product.variants.some((v) => v.color?.name === c.name && inStock(v))) ?? (product.colors.length === 1 ? product.colors[0] : null))?.name ?? null,
  );
  const [labelId, setLabelId] = useState<string | null>(null);
  const [qty, setQty] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [announce, setAnnounce] = useState("");

  const variant: ShopVariant | null = useMemo(() => {
    if (single) return single;
    if (byLabel) return product.variants.find((v) => v.id === labelId) ?? null;
    return (
      product.variants.find((v) => (!hasSize || v.size === size) && (!hasColor || v.color?.name === color) && (hasSize ? size !== null : true) && (hasColor ? color !== null : true)) ?? null
    );
  }, [single, byLabel, labelId, product.variants, hasSize, hasColor, size, color]);

  const maxQty = Math.max(1, Math.min(MAX_QTY, variant?.inStock ?? MAX_QTY));
  useEffect(() => setQty((q) => Math.min(q, maxQty)), [maxQty]);

  const sizeAvailable = (sz: string) => product.variants.some((v) => v.size === sz && (!color || v.color?.name === color) && inStock(v));
  const colorAvailable = (c: string) => product.variants.some((v) => v.color?.name === c && (!size || v.size === size) && inStock(v));
  /** A photo for each color thumbnail: the first image of any variant in that color. */
  const colorImage = (c: string) => product.variants.find((v) => v.color?.name === c && v.images.length)?.images[0] ?? null;

  const missing = !variant ? [hasColor && !color ? "a color" : null, hasSize && !size ? "a size" : null, byLabel && !labelId ? "an option" : null].filter(Boolean).join(" and ") : "";

  /* A color alone is enough to change the photos; the size doesn't have to be picked first. */
  useEffect(() => {
    const v = variant?.images.length ? variant : product.variants.find((x) => color && x.color?.name === color && x.images.length);
    onLook({ images: v?.images ?? [], label: variant?.label ?? color ?? "" });
  }, [variant, color, product.variants, onLook]);

  /* Sticky sidebar: pinned 24px under the site header when it fits the screen; when it is taller, pinned
     by its bottom edge instead, so its lower cards are never out of reach. */
  const colRef = useRef<HTMLDivElement>(null);
  const optionsRef = useRef<HTMLDivElement>(null);
  const buyRowRef = useRef<HTMLDivElement>(null);
  /* Phones: a bottom bar with Add to Cart whenever the card's own button is off screen. */
  const [barVisible, setBarVisible] = useState(false);
  useEffect(() => {
    const el = buyRowRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([entry]) => setBarVisible(!entry.isIntersecting), { rootMargin: "0px 0px -64px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    const el = colRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const place = () => {
      // Below the sticky site header.
      const offset = (document.querySelector("header")?.getBoundingClientRect().height ?? 0) + 24;
      el.style.top = `${Math.min(offset, window.innerHeight - el.offsetHeight - 24)}px`;
    };
    place();
    const ro = new ResizeObserver(place);
    ro.observe(el);
    window.addEventListener("resize", place);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", place);
    };
  }, []);

  useEffect(() => {
    if (variant) track("SelectVariant", { item_id: product.id, variant_id: variant.id, variant_label: variant.label });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [variant?.id]);

  async function onAdd() {
    track("AddToCartClick", { item_id: product.id, variant_id: variant?.id ?? "", quantity: String(qty) });
    if (!variant) {
      setError(`Please choose ${missing || "an option"}.`);
      return;
    }
    if (!inStock(variant)) {
      setError("This option is sold out. Please choose another.");
      return;
    }
    setError(null);
    try {
      const cart = await add(variant.id, qty);
      setDrawer("added");
      setAnnounce(`Added ${qty} ${product.name}, ${variant.label}, to your cart. Cart subtotal ${formatMoney(cart.subtotal)}.`);
      track("AddToCart", {
        item_id: product.id,
        item_name: product.name,
        variant_id: variant.id,
        quantity: String(qty),
        currency: variant.price.currency,
        value: toMajorString({ amountMinor: variant.price.amountMinor * qty, currency: variant.price.currency }),
      });
    } catch (e) {
      const msg = e instanceof ShopApiError ? e.message : "We couldn't add that to your cart. Please try again.";
      setError(msg);
      setAnnounce(msg);
      track("AddToCartError", { item_id: product.id, error_code: e instanceof ShopApiError ? e.code : "unknown" });
    }
  }

  const displayPrice = variant?.price ?? product.priceFrom;
  // Before a choice, the sale chip describes the cheapest variant (the "From" price shown).
  const cheapest = product.priceFrom ? product.variants.find((v) => v.price.amountMinor === product.priceFrom?.amountMinor) : undefined;
  const saleRef = variant ?? cheapest ?? null;
  const off = saleRef ? percentOff(saleRef.price, saleRef.compareAt) : 0;

  /* Stock is only worth a line when it changes the decision. */
  const stockNote = !product.available
    ? "Sold out"
    : variant?.stock === "sold_out"
      ? "Sold out in this option"
      : variant?.stock === "low_stock" && variant.inStock !== null
        ? `Only ${variant.inStock} left`
        : null;

  return (
    <div className={styles.buyCol} ref={colRef}>
      <div className={styles.buyCard}>
        <div className={styles.buyHead}>
          <h1 className={styles.pdpTitle}>{product.name}</h1>
          <p className={styles.pdpPrice}>
            <Price price={displayPrice} compareAt={saleRef?.compareAt} from={!variant && product.priceVaries} />
            {off > 0 && <span className={styles.pdpSave}>Save {off}%</span>}
          </p>
          {stockNote && <p className={styles.stockLow}>{stockNote}</p>}
        </div>

        <div className={styles.buyOptions} ref={optionsRef}>
        {hasColor && (
          <fieldset className={styles.fieldset}>
            <legend className={styles.legend}>
              Color{color ? <span>: {color}</span> : null}
            </legend>
            <div className={styles.colorThumbs}>
              {product.colors.map((c) => {
                const ok = colorAvailable(c.name);
                const img = colorImage(c.name);
                return (
                  <button
                    key={c.name}
                    type="button"
                    className={img ? styles.colorThumb : styles.colorPill}
                    aria-pressed={color === c.name}
                    aria-label={`${c.name}${ok ? "" : " (sold out)"}`}
                    title={c.name}
                    disabled={!ok}
                    onClick={() => {
                      setColor(c.name);
                      setError(null);
                      track("OptionClick", { option: "color", value: c.name, item_id: product.id });
                    }}
                  >
                    {img ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={img.url} alt="" width={64} height={80} loading="lazy" />
                    ) : (
                      <>
                        <span className={styles.swatch} style={{ background: c.swatch ?? "#ddd" }} aria-hidden="true" />
                        {c.name}
                      </>
                    )}
                  </button>
                );
              })}
            </div>
          </fieldset>
        )}

        {hasSize && (
          <fieldset className={styles.fieldset}>
            {/* The size guide sits inside the legend, in its own row, so it never lands on the size buttons
                (an absolutely positioned link drifts onto the grid in phone browsers' fieldset layout). */}
            <legend className={`${styles.legend} ${styles.sizeLegend}`}>
              <span className={styles.sizeLegendLabel}>
                Size{size ? <span>: {size}</span> : null}
              </span>
              <SizeGuide product={product} track={track} />
            </legend>
            <div className={styles.sizeGrid}>
              {product.sizes.map((sz) => {
                const ok = sizeAvailable(sz);
                return (
                  <button
                    key={sz}
                    type="button"
                    className={styles.sizeBtn}
                    aria-pressed={size === sz}
                    disabled={!ok}
                    onClick={() => {
                      setSize(sz);
                      setError(null);
                      track("OptionClick", { option: "size", value: sz, item_id: product.id });
                    }}
                  >
                    {sz}
                    {!ok && <span className={styles.srOnly}> (sold out)</span>}
                  </button>
                );
              })}
            </div>
          </fieldset>
        )}

        {byLabel && (
          <fieldset className={styles.fieldset}>
            <legend className={styles.legend}>Option</legend>
            <div className={styles.optionList}>
              {product.variants.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  className={styles.sizeBtn}
                  aria-pressed={labelId === v.id}
                  disabled={!inStock(v)}
                  onClick={() => {
                    setLabelId(v.id);
                    setError(null);
                    track("OptionClick", { option: "variant", value: v.label, item_id: product.id });
                  }}
                >
                  {v.label}
                </button>
              ))}
            </div>
          </fieldset>
        )}

        {error && (
          <p className={styles.fieldError} role="alert">
            {error}
          </p>
        )}

        </div>

        <div className={styles.buyRow} ref={buyRowRef}>
          <div className={styles.qtyRow} role="group" aria-label="Quantity">
            <button
              type="button"
              className={styles.qtyBtn}
              aria-label="Decrease quantity"
              disabled={qty <= 1}
              onClick={() => {
                setQty((q) => Math.max(1, q - 1));
                track("QuantityClick", { direction: "down", item_id: product.id });
              }}
            >
              −
            </button>
            <output className={styles.qtyValue} aria-live="polite" aria-label={`Quantity ${qty}`}>
              {qty}
            </output>
            <button
              type="button"
              className={styles.qtyBtn}
              aria-label="Increase quantity"
              disabled={qty >= maxQty}
              onClick={() => {
                setQty((q) => Math.min(maxQty, q + 1));
                track("QuantityClick", { direction: "up", item_id: product.id });
              }}
            >
              +
            </button>
          </div>
          <button type="button" className={styles.btn} onClick={onAdd} disabled={busy || !product.available} aria-disabled={busy || !product.available}>
            {busy ? "Adding…" : product.available ? "Add to Cart" : "Sold out"}
          </button>
        </div>

        <div aria-live="polite" className={styles.srOnly}>
          {announce}
        </div>

        <p className={styles.help}>
          {sizeGuideFor(product).show && "Made to order, so we can't accept returns for size. "}
          Shipping and taxes are calculated at checkout.
        </p>
      </div>

      {product.available && (
        <div className={`${styles.stickyBuy} ${barVisible ? styles.stickyBuyOn : ""}`} aria-hidden={!barVisible}>
          <div className={styles.stickyBuyText}>
            <span className={styles.stickyBuyName}>{product.name}</span>
            <Price price={displayPrice} from={!variant && product.priceVaries} />
          </div>
          <button
            type="button"
            className={styles.btn}
            disabled={busy}
            tabIndex={barVisible ? 0 : -1}
            onClick={() => {
              track("StickyAddClick", { item_id: product.id, has_variant: variant ? "yes" : "no" });
              if (!variant) optionsRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
              onAdd();
            }}
          >
            {busy ? "Adding…" : variant ? "Add to Cart" : missing ? `Choose ${missing.replace(/^an? /, "").replace(/ and an? /, " & ")}` : "Add to Cart"}
          </button>
        </div>
      )}

      <div className={styles.pdpCard}>
        <ul className={styles.pdpTrust}>
          <li>
            <SecureIcon width={24} height={24} />
            Secure checkout
          </li>
          <li>
            <GuestIcon width={24} height={24} />
            No account needed
          </li>
          <li>
            <Link href={SHOP_LINKS.contact} onClick={() => track("SupportClicked", { event_label: "pdp" })}>
              <SupportIcon width={24} height={24} />
              Contact support
            </Link>
          </li>
        </ul>
      </div>

      <div className={`${styles.pdpCard} ${styles.pdpInfo}`}>
          {product.descriptionHtml && (
            <details className={styles.details} open onToggle={(e) => (e.currentTarget as HTMLDetailsElement).open && track("InfoToggle", { section: "description", item_id: product.id })}>
              <summary>Description</summary>
              <div className={styles.prose} dangerouslySetInnerHTML={{ __html: product.descriptionHtml }} />
            </details>
          )}
          {product.info.map((sec) => (
            <details key={sec.kind + sec.title} className={styles.details} onToggle={(e) => (e.currentTarget as HTMLDetailsElement).open && track("InfoToggle", { section: sec.kind, item_id: product.id })}>
              <summary>{sec.title}</summary>
              <div className={styles.prose} dangerouslySetInnerHTML={{ __html: sec.html }} />
            </details>
          ))}
          {!product.info.some((sec) => sec.kind === "returns") && (
          <details className={styles.details} onToggle={(e) => (e.currentTarget as HTMLDetailsElement).open && track("InfoToggle", { section: "shipping_returns", item_id: product.id })}>
            <summary>Shipping &amp; returns</summary>
            <div className={styles.prose}>
              <p>Shipping and taxes are calculated at checkout.</p>
              <p>
                <Link href={SHOP_LINKS.returns} onClick={() => track("PolicyClick", { event_label: "returns" })}>
                  Read the shipping, returns &amp; FAQ page
                </Link>
              </p>
            </div>
          </details>
          )}
      </div>
    </div>
  );
}

/* ---------- Page ---------- */

export default function WShopProductPage(props: Props) {
  const slug = props.unavailable ? "unavailable" : props.product.slug;
  const pageSlug = `w-shop/products/${slug}`;
  const track = useCallback((name: string, params: Record<string, string> = {}) => {
    gtagTrigger(`${EVENT_PREFIX}${name}`, { ...params, ppid: getCookie("ppid"), hashed_email: getHem() });
  }, []);

  const [look, setLook] = useState<Look>({ images: [], label: "" });
  useShopPageEvents(pageSlug, track, props.unavailable ? {} : { item_id: props.product.id });
  useEffect(() => {
    if (!props.unavailable) {
      const p = props.product;
      track("ViewItem", { item_id: p.id, item_name: p.name, currency: p.priceFrom?.currency ?? "", value: p.priceFrom ? toMajorString(p.priceFrom) : "" });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  if (props.unavailable) {
    return (
      <>
        <Head>
          <title>Store unavailable | Essentially W Shop</title>
          <meta name="robots" content="noindex" />
        </Head>
        <ShopAnalytics pageSlug={pageSlug} track={track}>
          <ShopLayout current="product" track={track}>
            <div className={`${styles.container} ${styles.section}`}>
              <div className={`${styles.notice} ${styles.noticeError}`} role="status">
                <strong>The store is temporarily unavailable.</strong> Please check back shortly.
              </div>
            </div>
          </ShopLayout>
        </ShopAnalytics>
      </>
    );
  }

  const p = props.product;
  const categorySlug = categorize(p.name);
  const category = categorySlug ? getCategory(categorySlug) : undefined;
  const canonical = `${SITE_URL}/products/${p.slug}/`;
  const plainDescription = p.descriptionHtml.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 160);
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Product",
        name: p.name,
        description: plainDescription || undefined,
        image: p.images.map((i) => i.url),
        brand: { "@type": "Brand", name: "Essentially W" },
        offers: p.variants.map((v) => ({
          "@type": "Offer",
          sku: v.id,
          name: v.label,
          price: toMajorString(v.price),
          priceCurrency: v.price.currency,
          availability: v.stock === "sold_out" ? "https://schema.org/OutOfStock" : "https://schema.org/InStock",
          url: canonical,
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Shop", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: p.name, item: canonical },
        ],
      },
    ],
  };

  return (
    <>
      <Head>
        <title>{`${p.name} | Essentially W Shop`}</title>
        {plainDescription && <meta name="description" content={plainDescription} />}
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="canonical" href={canonical} />
        <meta property="og:title" content={p.name} />
        <meta property="og:type" content="product" />
        <meta property="og:url" content={canonical} />
        {p.images[0] && <meta property="og:image" content={p.images[0].url} />}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      </Head>
      <ShopAnalytics pageSlug={pageSlug} track={track}>
        <ShopLayout current="product" track={track}>
          <div className={`${styles.container} ${styles.pageTop}`}>
            <nav aria-label="Breadcrumb" className={styles.crumbs}>
              <ol>
                <li>
                  <Link href={ALL_PATH} onClick={() => track("BreadcrumbClick", { event_label: "all" })}>
                    Shop all
                  </Link>
                </li>
                {category && (
                  <li>
                    <Link href={categoryPath(category.slug)} onClick={() => track("BreadcrumbClick", { event_label: category.slug })}>
                      {category.label}
                    </Link>
                  </li>
                )}
                <li aria-current="page">{p.name}</li>
              </ol>
            </nav>
            <div className={styles.pdp}>
              <Gallery product={p} look={look} track={track} />
              <BuyBox key={p.id} product={p} track={track} onLook={setLook} />
            </div>
          </div>
          {props.related.length > 0 && (
            <section className={`${styles.section} ${styles.sectionAlt}`} aria-labelledby="related-title">
              <div className={styles.container}>
                <div className={styles.sectionHead}>
                  <div>
                    <h2 id="related-title" className={styles.sectionTitle}>
                      You may also like
                    </h2>
                  </div>
                  <Link href={ALL_PATH} className={styles.linkArrow} onClick={() => track("SectionLinkClick", { section: "related" })}>
                    Shop all
                    <ArrowIcon width={18} height={18} />
                  </Link>
                </div>
                <ul className={styles.grid}>
                  {props.related.map((r, i) => (
                    <li key={r.id}>
                      <ProductCard
                        product={r}
                        position={i + 1}
                        onSelect={(item, position) =>
                          track("SelectItem", { item_list_name: "related", item_id: item.id, item_name: item.name, index: String(position), source_item_id: p.id })
                        }                      />
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          )}
        </ShopLayout>
      </ShopAnalytics>
    </>
  );
}

/** "You may also like": the same category first, in-stock before sold out, then the rest of the
    shop in featured order. Never fails the page: on any error the section is simply left out. */
async function loadRelated(slug: string): Promise<ShopProductSummary[]> {
  try {
    const { loadStorefront, sortProducts, toSummaries } = await import("../../lib/w-shop/listing");
    const { categorize } = await import("../../lib/w-shop/categories");
    const { DEFAULT_CURRENCY } = await import("../../lib/w-shop/config");
    const store = await loadStorefront(DEFAULT_CURRENCY);
    const current = store.products.find((x) => x.slug === slug);
    const category = current ? categorize(current.name) : null;
    const others = sortProducts(toSummaries(store.products.filter((x) => x.slug !== slug)), "featured");
    const names = new Map(store.products.map((x) => [x.id, x.name]));
    const same = category ? others.filter((x) => categorize(names.get(x.id) ?? "") === category) : [];
    const rest = others.filter((x) => !same.includes(x));
    return [...same, ...rest].sort((a, b) => Number(b.available) - Number(a.available)).slice(0, RELATED_COUNT);
  } catch {
    return [];
  }
}

export const getServerSideProps: GetServerSideProps<Props> = async (ctx) => {
  const { loadProduct } = await import("../../lib/w-shop/catalog");
  const { DEFAULT_CURRENCY } = await import("../../lib/w-shop/config");
  const { cacheCatalog, unavailable } = await import("../../lib/w-shop/ssr");
  const slug = String(ctx.params?.slug ?? "");
  if (!/^[a-z0-9][a-z0-9-]{0,199}$/i.test(slug)) return { notFound: true };
  try {
    const [product, related] = await Promise.all([loadProduct(slug, DEFAULT_CURRENCY), loadRelated(slug)]);
    if (!product) return { notFound: true };
    cacheCatalog(ctx);
    return { props: { product, related } };
  } catch (err) {
    return unavailable(ctx, err, "product");
  }
};

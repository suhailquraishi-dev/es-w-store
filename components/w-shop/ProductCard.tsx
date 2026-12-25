/* Product card from the design: image (310×387.5 ratio), one badge (Sold out, "Just launched"
   when created in the last 30 days, or "Save N%" when the provider's compare-at price is really
   higher), name, price, and every color as a dot (up to six, then "+N").

   Photos: with more than one, the card slides to the next photo every 7 seconds while it is on
   screen (up to five photos, then back to the first). Each photo is its own opaque slide, so a
   transparent product photo never shows another through it. Cards start a little apart so a row
   doesn't flip in lockstep; sliding pauses while the card is hovered or focused, while the tab is
   hidden, and never runs for people who ask for reduced motion. */

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import styles from "./shop.module.css";
import ArrowIcon from "../icons/w-shop/icon-arrow";
import { formatMoney } from "../../lib/w-shop/money";
import type { Money, ShopProductSummary } from "../../lib/w-shop/types";

const SLIDE_EVERY_MS = 7000;
const MAX_PHOTOS = 5;
/** Matches the .cardTrack transition. */
const SLIDE_MS = 600;

export function Price({ price, compareAt, from }: { price: Money | null; compareAt?: Money | null; from?: boolean }) {
  if (!price) return <span className={styles.price}>Price unavailable</span>;
  return (
    <span className={styles.price}>
      <span>
        {from ? "From " : ""}
        {formatMoney(price)}
      </span>
      {compareAt && (
        <>
          <span className={styles.srOnly}>, was </span>
          <s className={styles.compareAt}>{formatMoney(compareAt)}</s>
        </>
      )}
    </span>
  );
}

/** Steps 0, 1, … n-1 and then onto a copy of the first photo (index n), which snaps back to 0 without
    animating, so the loop always slides forward. Returns the step, whether to animate, and the ref the
    visibility check watches. */
function useAutoSlide(count: number, position: number) {
  const ref = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  const [animate, setAnimate] = useState(true);
  const paused = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (count < 2 || !el || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer: number | undefined;
    let onScreen = false;
    const stop = () => {
      window.clearTimeout(timer);
      timer = undefined;
    };
    const schedule = (delay: number) => {
      stop();
      timer = window.setTimeout(() => {
        if (!paused.current) {
          setAnimate(true);
          setStep((s) => s + 1);
        }
        schedule(SLIDE_EVERY_MS);
      }, delay);
    };
    const sync = () => (onScreen && !document.hidden ? timer === undefined && schedule(SLIDE_EVERY_MS + (position % 4) * 700) : stop());
    const io = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      sync();
    }, { threshold: 0.5 });
    io.observe(el);
    document.addEventListener("visibilitychange", sync);
    return () => {
      stop();
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [count, position]);

  // After sliding onto the copy of photo 1, jump back to the real one with no animation.
  useEffect(() => {
    if (step < count || count < 2) return;
    const t = window.setTimeout(() => {
      setAnimate(false);
      setStep(0);
    }, SLIDE_MS);
    return () => window.clearTimeout(t);
  }, [step, count]);

  const pause = (on: boolean) => {
    paused.current = on;
  };
  return { ref, step, animate, pause };
}

export default function ProductCard({
  product,
  position,
  onSelect,
  eager,
}: {
  product: ShopProductSummary;
  position: number;
  onSelect: (p: ShopProductSummary, position: number) => void;
  eager?: boolean;
}) {
  const all = product.images?.length ? product.images : product.image ? [product.image] : [];
  const images = all.slice(0, MAX_PHOTOS);
  const { ref, step, animate, pause } = useAutoSlide(images.length, position);
  /** Photos are only fetched once the slider is about to reach them. */
  const [reached, setReached] = useState(1);
  useEffect(() => setReached((r) => Math.max(r, Math.min(step + 2, images.length))), [step, images.length]);
  const slides = images.length > 1 ? [...images, images[0]] : images;
  const active = images.length ? step % images.length : 0;

  const off = product.compareAt && product.priceFrom ? Math.round((1 - product.priceFrom.amountMinor / product.compareAt.amountMinor) * 100) : 0;
  const badge = !product.available ? "Sold out" : product.isNew ? "Just launched" : off > 0 ? `Save ${off}%` : null;
  const saleBadge = product.available && off > 0 && !product.isNew;
  const dots = product.swatches.filter((c) => c.swatch);
  return (
    <div className={styles.card} onMouseEnter={() => pause(true)} onMouseLeave={() => pause(false)} onFocus={() => pause(true)} onBlur={() => pause(false)}>
      <Link href={`/products/${product.slug}/`} className={styles.cardLink} onClick={() => onSelect(product, position)}>
        <div className={styles.cardMedia} ref={ref}>
          {slides.length ? (
            <div className={`${styles.cardTrack} ${animate ? "" : styles.cardTrackInstant}`} style={{ transform: `translateX(-${step * 100}%)` }}>
              {slides.map((im, i) => (
                <div key={`${im.url}-${i}`} className={styles.cardSlide} aria-hidden={i !== step || undefined}>
                  {(i < reached || i === slides.length - 1) && (
                    // Provider CDN images: plain <img> with intrinsic size, so no layout shift.
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={im.url} alt="" width={im.width} height={im.height} loading={eager && i === 0 ? "eager" : "lazy"} decoding="async" />
                  )}
                </div>
              ))}
            </div>
          ) : (
            <span className={styles.noImage}>Image coming soon</span>
          )}
          {badge && <span className={`${styles.cardBadge} ${!product.available ? styles.cardBadgeOut : saleBadge ? styles.cardBadgeSale : ""}`}>{badge}</span>}
          {images.length > 1 && (
            <span className={styles.cardPager} aria-hidden="true">
              {images.map((im, i) => (
                <span key={im.url} className={i === active ? styles.cardPagerOn : undefined} />
              ))}
            </span>
          )}
        </div>
        <h3 className={styles.cardTitle}>{product.name}</h3>
      </Link>
      <div className={styles.cardBuy}>
        <Price price={product.priceFrom} compareAt={product.compareAt} from={product.priceVaries} />
        <span className={styles.cardGo} aria-hidden="true">
          <ArrowIcon width={20} height={20} />
        </span>
      </div>
      {dots.length > 0 && (
        <p className={styles.cardDots}>
          <span className={styles.srOnly}>
            {product.colorCount === 1 ? "Color" : `${product.colorCount} colors`}: {product.swatches.map((c) => c.name).join(", ")}
          </span>
          {dots.map((c) => (
            <span key={c.name} className={styles.cardDot} style={{ background: c.swatch ?? undefined }} title={c.name} aria-hidden="true" />
          ))}
          {product.colorCount > dots.length && (
            <span className={styles.cardDotMore} aria-hidden="true">
              +{product.colorCount - dots.length}
            </span>
          )}
        </p>
      )}
    </div>
  );
}

/* Home hero carousel: one product at a time, looping. Each slide is a large product cut-out, plus the hero card for that
   same product (name, price, saving and link always match what's shown).

   - Moves every 5s: the next photo glides in from the right while the current one glides out to the left, both
     eased; the card for that product cross-fades in place. Loops in order.
   - Pauses while the hero is hovered or has keyboard focus, while it's off screen, and while the tab is hidden.
   - Reduced motion: the first slide, still.
   - Phones and tablets show the photo under the copy; desktop places it beside the copy. The card shows from tablet up.
     Inactive slides are hidden from screen readers and the keyboard. */

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import styles from "./shop.module.css";
import { Price } from "./ProductCard";
import type { ShopProductSummary } from "../../lib/w-shop/types";
import type { ShopTrack } from "./ShopAnalytics";
import ArrowIcon from "../icons/w-shop/icon-arrow";

export type HeroSlide = {
  key: string;
  image: string;
  alt: string;
  /** The cut-out's own size, so the browser reserves its shape. */
  size: { w: number; h: number };
  product: ShopProductSummary | null;
};

const EVERY_MS = 5000;

export default function HeroCarousel({ slides, track }: { slides: HeroSlide[]; track: ShopTrack }) {
  // `leaving` is the slide on its way out to the left; every other inactive slide waits off to the right.
  const [{ active, leaving }, setState] = useState({ active: 0, leaving: -1 });
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    const hero = el?.closest("section");
    if (!el || !hero || slides.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let hovered = false;
    let focused = false;
    let onScreen = true;
    const timer = window.setInterval(() => {
      if (hovered || focused || !onScreen || document.hidden) return;
      setState(({ active: i }) => ({ active: (i + 1) % slides.length, leaving: i }));
    }, EVERY_MS);
    const enter = () => (hovered = true);
    const leave = () => (hovered = false);
    const fin = () => (focused = true);
    const fout = (e: FocusEvent) => (focused = hero.contains(e.relatedTarget as Node));
    hero.addEventListener("mouseenter", enter);
    hero.addEventListener("mouseleave", leave);
    hero.addEventListener("focusin", fin);
    hero.addEventListener("focusout", fout);
    const io = typeof IntersectionObserver !== "undefined" ? new IntersectionObserver(([e]) => (onScreen = e.isIntersecting), { threshold: 0.2 }) : null;
    io?.observe(hero);
    return () => {
      window.clearInterval(timer);
      hero.removeEventListener("mouseenter", enter);
      hero.removeEventListener("mouseleave", leave);
      hero.removeEventListener("focusin", fin);
      hero.removeEventListener("focusout", fout);
      io?.disconnect();
    };
  }, [slides.length]);

  return (
    <>
      <div ref={ref} className={styles.heroSlides}>
        {slides.map((s, i) => (
          <div
            key={s.key}
            className={`${styles.heroSlide} ${i === active ? styles.heroSlideOn : i === leaving ? styles.heroSlideOut : ""}`}
            aria-hidden={i !== active || undefined}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={s.image} alt={i === active ? s.alt : ""} width={s.size.w} height={s.size.h} loading={i === 0 ? "eager" : "lazy"} decoding="async" {...(i === 0 ? { fetchpriority: "high" } : {})} />
          </div>
        ))}
      </div>
      {slides.map((s, i) => {
        const p = s.product;
        if (!p) return null;
        const on = i === active;
        const save = p.compareAt && p.priceFrom ? Math.round((1 - p.priceFrom.amountMinor / p.compareAt.amountMinor) * 100) : 0;
        return (
          <Link
            key={s.key}
            href={`/products/${p.slug}/`}
            className={`${styles.heroTag} ${on ? styles.heroTagOn : ""}`}
            aria-hidden={!on || undefined}
            tabIndex={on ? undefined : -1}
            onClick={() => track("HeroTagClick", { event_label: p.slug, slide: String(i + 1) })}
          >
            {save > 0 && <span className={styles.heroTagSave}>Save {save}%</span>}
            <span className={styles.heroTagName}>{p.name}</span>
            <Price price={p.priceFrom} compareAt={p.compareAt} from={p.priceVaries} />
            <span className={styles.heroTagCta}>
              Shop now
              <ArrowIcon width={16} height={16} style={{ transform: "rotate(-45deg)" }} />
            </span>
          </Link>
        );
      })}
    </>
  );
}

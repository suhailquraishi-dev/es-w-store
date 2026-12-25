/* "Size guide" beside a product's size selector (QA-003), in a native modal <dialog> (focus trapped, Escape and the
   backdrop close it, focus returns to the button).

   Only real data, never guessed measurements:
   - the product's Size & Fit section from Fourthwall (SIZE_AND_FIT), when the merch team has added one;
   - the fit notes Fourthwall already lists for the product (lines that mention fit, e.g. "Relaxed fit that runs large");
   - when there are no measurements, it says so, notes that made-to-order items can't be returned for size, and
     points to support. Adding a Size & Fit section in the Fourthwall dashboard makes it appear here. */

import React, { useRef } from "react";
import Link from "next/link";
import styles from "./shop.module.css";
import { SHOP_LINKS } from "../../lib/w-shop/links";
import type { ShopProduct } from "../../lib/w-shop/types";
import CloseIcon from "../icons/w-shop/icon-close";

/** Letter sizes (2XS–6XL) mean garment sizing, where a guide is expected even without data. */
const APPAREL_SIZE = /^(\d?X{0,3}S|S|M|L|\d?X{1,3}L|XL)$/i;

const FIT_LINE = /\b(fit|fits|runs (?:large|small|true)|true to size|oversized|relaxed|slim|boxy|cropped|unisex sizing|size up|size down)\b/i;

/** Plain-text lines of an HTML fragment (list items, paragraphs, line breaks). */
function lines(html: string): string[] {
  return html
    .replace(/<(br|\/li|\/p|\/div|\/h\d)[^>]*>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&nbsp;/g, " ")
    .replace(/&#39;|&rsquo;/g, "'")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
}

export function sizeGuideFor(product: ShopProduct) {
  const sizeFit = product.info.find((s) => s.kind === "size_fit") ?? null;
  const fitNotes = [...new Set([product.descriptionHtml, ...product.info.filter((s) => s.kind === "details").map((s) => s.html)].flatMap(lines))].filter((l) => FIT_LINE.test(l) && l.length < 160);
  const apparel = product.sizes.some((s) => APPAREL_SIZE.test(s.trim()));
  return { sizeFit, fitNotes, show: !!sizeFit || apparel };
}

export default function SizeGuide({ product, track }: { product: ShopProduct; track: (name: string, params?: Record<string, string>) => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const { sizeFit, fitNotes, show } = sizeGuideFor(product);
  if (!show) return null;

  const open = () => {
    track("SizeGuideOpen", { item_id: product.id, has_measurements: sizeFit ? "yes" : "no" });
    ref.current?.showModal();
  };
  const close = () => ref.current?.close();
  const titleId = `size-guide-${product.id}`;

  return (
    <>
      <button type="button" className={styles.sizeGuideBtn} onClick={open} aria-haspopup="dialog">
        Size guide
      </button>
      <dialog
        ref={ref}
        data-lenis-prevent
        className={styles.sizeDialog}
        aria-labelledby={titleId}
        onClick={(e) => e.target === ref.current && close()}
      >
        <div className={styles.sizeDialogInner}>
          <div className={styles.sizeDialogHead}>
            <h2 id={titleId} className={styles.h2}>
              Size guide
            </h2>
            <button type="button" className={styles.sizeDialogClose} onClick={close} aria-label="Close size guide">
              <CloseIcon width={20} height={20} />
            </button>
          </div>
          <p className={styles.sizeDialogProduct}>{product.name}</p>

          {fitNotes.length > 0 && (
            <div className={styles.sizeDialogSection}>
              <h3 className={styles.legend}>Fit</h3>
              <ul>
                {fitNotes.map((n) => (
                  <li key={n}>{n}</li>
                ))}
              </ul>
            </div>
          )}

          {sizeFit ? (
            <div className={styles.sizeDialogSection}>
              <h3 className={styles.legend}>{sizeFit.title || "Size & fit"}</h3>
              {/* Sanitized server-side (lib/w-shop/sanitize.ts); tables scroll sideways on small screens. */}
              <div className={`${styles.prose} ${styles.sizeDialogTable}`} dangerouslySetInnerHTML={{ __html: sizeFit.html }} />
            </div>
          ) : (
            <div className={styles.sizeDialogSection}>
              <h3 className={styles.legend}>Measurements</h3>
              <p>Detailed measurements for this item aren&apos;t available yet. If you&apos;re between sizes, our support team can help you choose.</p>
            </div>
          )}

          <p className={styles.sizeDialogNote}>Every item is made to order, so we can&apos;t accept returns for size. Please check the fit before you order.</p>
          <Link
            href={SHOP_LINKS.contact}
            className={`${styles.btn} ${styles.btnGhost}`}
            onClick={() => {
              track("SupportClicked", { event_label: "size_guide", item_id: product.id });
              close();
            }}
          >
            Ask about sizing
          </Link>
        </div>
      </dialog>
    </>
  );
}

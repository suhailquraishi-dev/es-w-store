/* Product card: the photo, name, price (with the saving when the provider's compare-at price is really higher) and,
   when there is a choice, every color as a dot (up to six, then "+N"). The photo carries a badge only for news that
   changes what a shopper does: "Just launched" (created in the last 30 days) or "Sold out".

   Cards hold still. With a mouse, hovering cross-fades to the second photo, which is only fetched on that first hover. */

import React, { useState } from "react";
import Link from "next/link";
import styles from "./shop.module.css";
import { formatMoney } from "../../lib/w-shop/money";
import type { Money, ShopProductSummary } from "../../lib/w-shop/types";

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
  const first = product.images?.[0] ?? product.image;
  const second = product.images?.[1];
  const [hovered, setHovered] = useState(false);
  const [secondReady, setSecondReady] = useState(false);

  const off = product.compareAt && product.priceFrom ? Math.round((1 - product.priceFrom.amountMinor / product.compareAt.amountMinor) * 100) : 0;
  const badge = !product.available ? "Sold out" : product.isNew ? "Just launched" : null;
  const dots = product.colorCount > 1 ? product.swatches.filter((c) => c.swatch) : [];
  return (
    <div className={styles.card} onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}>
      <Link href={`/products/${product.slug}/`} className={styles.cardLink} onClick={() => onSelect(product, position)}>
        <div className={styles.cardMedia}>
          {/* Provider CDN images: plain <img> with intrinsic size, so no layout shift. */}
          {first ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={first.url} alt="" width={first.width} height={first.height} loading={eager ? "eager" : "lazy"} decoding="async" />
          ) : (
            <span className={styles.noImage}>Image coming soon</span>
          )}
          {second && hovered && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={second.url} alt="" width={second.width} height={second.height} decoding="async" className={`${styles.cardAlt} ${secondReady ? styles.cardAltReady : ""}`} onLoad={() => setSecondReady(true)} />
          )}
          {badge && <span className={`${styles.cardBadge} ${!product.available ? styles.cardBadgeOut : ""}`}>{badge}</span>}
        </div>
        <h3 className={styles.cardTitle}>{product.name}</h3>
      </Link>
      <div className={styles.cardBuy}>
        <Price price={product.priceFrom} compareAt={product.compareAt} from={product.priceVaries} />
        {off > 0 && <span className={styles.cardOff}>{off}% off</span>}
      </div>
      {dots.length > 0 && (
        <p className={styles.cardDots}>
          <span className={styles.srOnly}>
            {product.colorCount} colors: {product.swatches.map((c) => c.name).join(", ")}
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

/* Mini cart: opens under the header's Cart link when a mouse hovers it or the keyboard focuses
   it (desktop only; on touch screens Cart simply opens the cart page). Shows what's in the
   cart, the subtotal and a Checkout button that starts the same secure checkout as the cart
   page (prices and stock re-checked on the server first). */

import React, { useState } from "react";
import Link from "next/link";
import styles from "./shop.module.css";
import { useCart, useOnPageRestore, ShopApiError } from "./CartContext";
import { formatMoney, toMajorString } from "../../lib/w-shop/money";
import type { ShopTrack } from "./ShopAnalytics";

const SHOWN = 3;

export default function MiniCart({ id, cartPath, shopPath, track }: { id: string; cartPath: string; shopPath: string; track: ShopTrack }) {
  const { cart, loading, busy, checkout } = useCart();
  const [checkingOut, setCheckingOut] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Back from the hosted checkout: the restored page must not stay on "Opening…" with Checkout disabled.
  useOnPageRestore(() => setCheckingOut(false));

  async function onCheckout() {
    if (!cart) return;
    const params = { value: toMajorString(cart.subtotal), currency: cart.currency, item_count: String(cart.itemCount), source: "mini_cart" };
    track("BeginCheckoutClick", params);
    setCheckingOut(true);
    setError(null);
    try {
      const { checkoutUrl } = await checkout(cart.subtotal.amountMinor);
      track("BeginCheckout", params);
      window.location.assign(checkoutUrl);
    } catch (e) {
      setCheckingOut(false);
      setError(e instanceof ShopApiError ? e.message : "We couldn't start checkout. Please try again.");
      track("CheckoutBlocked", { error_code: e instanceof ShopApiError ? e.code : "unknown", source: "mini_cart" });
    }
  }

  const lines = cart?.lines ?? [];
  const blocked = lines.some((l) => l.stock === "sold_out" || (l.inStock !== null && l.quantity > l.inStock));
  const more = lines.length - SHOWN;

  return (
    <div id={id} className={styles.miniCart} role="region" aria-label="Cart summary">
      {loading && !cart ? (
        <p className={styles.miniEmpty}>Loading your cart…</p>
      ) : !cart || cart.itemCount === 0 ? (
        <div className={styles.miniEmptyWrap}>
          <p className={styles.miniEmpty}>Your cart is empty.</p>
          <Link href={shopPath} className={`${styles.btn} ${styles.btnGhost} ${styles.miniBtn}`} onClick={() => track("MiniCartClick", { event_label: "shop" })}>
            Start shopping
          </Link>
        </div>
      ) : (
        <>
          <p className={styles.miniHead}>
            <span>Your cart</span>
            <span className={styles.miniCount}>
              {cart.itemCount} {cart.itemCount === 1 ? "item" : "items"}
            </span>
          </p>
          <ul className={styles.miniLines}>
            {lines.slice(0, SHOWN).map((l) => (
              <li key={l.variantId} className={styles.miniLine}>
                <span className={styles.miniThumb}>
                  {l.image && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={l.image.url} alt="" width={56} height={56} loading="lazy" />
                  )}
                </span>
                <span className={styles.miniInfo}>
                  <Link href={`/products/${l.productSlug}/`} className={styles.miniName} onClick={() => track("MiniCartClick", { event_label: "product", item_id: l.productSlug })}>
                    {l.productName}
                  </Link>
                  <span className={styles.miniMeta}>
                    {l.variantLabel ? `${l.variantLabel} · ` : ""}Qty {l.quantity}
                  </span>
                  {l.stock === "sold_out" && <span className={styles.miniWarn}>Sold out</span>}
                </span>
                <span className={styles.miniPrice}>{formatMoney(l.lineTotal)}</span>
              </li>
            ))}
          </ul>
          {more > 0 && (
            <Link href={cartPath} className={styles.miniMore} onClick={() => track("MiniCartClick", { event_label: "more_items" })}>
              + {more} more {more === 1 ? "item" : "items"}
            </Link>
          )}
          <p className={styles.miniTotal}>
            <span>Subtotal</span>
            <span>{formatMoney(cart.subtotal)}</span>
          </p>
          {(error || blocked) && <p className={styles.fieldError}>{error ?? "Some items are sold out. Review your cart to continue."}</p>}
          <div className={styles.miniActions}>
            <Link href={cartPath} className={`${styles.btn} ${styles.btnGhost} ${styles.miniBtn}`} onClick={() => track("MiniCartClick", { event_label: "view_cart" })}>
              View cart
            </Link>
            <button type="button" className={`${styles.btn} ${styles.miniBtn}`} onClick={onCheckout} disabled={busy || checkingOut || blocked}>
              {checkingOut ? "Opening…" : "Checkout"}
            </button>
          </div>
        </>
      )}
    </div>
  );
}

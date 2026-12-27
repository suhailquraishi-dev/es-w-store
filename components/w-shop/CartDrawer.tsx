/* Cart drawer: slides in from the right when the header's Cart is pressed or something is added, on every screen size.
   Quantities and removal work in place, and Checkout starts the same secure checkout as the cart page (prices and stock
   re-checked on the server first). A native modal <dialog>: traps focus, closes on Escape and on the backdrop, and
   returns focus to whatever opened it. Without JavaScript the Cart link still opens the cart page. */

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import styles from "./shop.module.css";
import { useCart, useOnPageRestore, ShopApiError } from "./CartContext";
import { formatMoney, toMajorString } from "../../lib/w-shop/money";
import { MAX_CART_LINE_QUANTITY } from "../../lib/w-shop/limits";
import type { CartLine } from "../../lib/w-shop/types";
import type { ShopTrack } from "./ShopAnalytics";
import CheckIcon from "../icons/w-shop/icon-check";
import CloseIcon from "../icons/w-shop/icon-close";

export default function CartDrawer({ cartPath, shopPath, track }: { cartPath: string; shopPath: string; track: ShopTrack }) {
  const { cart, loading, busy, error: loadError, checkout, setQuantity, remove, drawer, setDrawer } = useCart();
  const ref = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  const [checkingOut, setCheckingOut] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const open = drawer !== "closed";
  // Back from the hosted checkout: the restored page must not stay on "Opening…" with Checkout disabled.
  useOnPageRestore(() => setCheckingOut(false));

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      setError(null);
      d.showModal();
      document.documentElement.classList.add(styles.noScroll);
    } else if (!open) {
      if (d.open) d.close();
      document.documentElement.classList.remove(styles.noScroll);
    }
  }, [open]);

  useEffect(() => {
    const close = () => setDrawer("closed");
    router.events.on("routeChangeStart", close);
    return () => {
      router.events.off("routeChangeStart", close);
      document.documentElement.classList.remove(styles.noScroll);
    };
  }, [router.events, setDrawer]);

  async function onCheckout() {
    if (!cart) return;
    const params = { value: toMajorString(cart.subtotal), currency: cart.currency, item_count: String(cart.itemCount), source: "cart_drawer" };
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
      track("CheckoutBlocked", { error_code: e instanceof ShopApiError ? e.code : "unknown", source: "cart_drawer" });
    }
  }

  async function change(line: CartLine, next: number) {
    track(next === 0 ? "RemoveClick" : next > line.quantity ? "QuantityIncrease" : "QuantityDecrease", { variant_id: line.variantId, quantity: String(next), source: "cart_drawer" });
    setError(null);
    try {
      const updated = next === 0 ? await remove(line.variantId) : await setQuantity(line.variantId, next);
      if (next === 0) track("RemoveFromCart", { variant_id: line.variantId, item_name: line.productName, quantity: String(line.quantity) });
      else if (updated.warnings[0]) setError(updated.warnings[0]);
    } catch (e) {
      setError(e instanceof ShopApiError ? e.message : "We couldn't update your cart. Please try again.");
    }
  }

  const lines = cart?.lines ?? [];
  const blocked = lines.some((l) => l.stock === "sold_out" || (l.inStock !== null && l.quantity > l.inStock));
  const title = drawer === "added" ? "Added to your cart" : "Your cart";

  return (
    <dialog
      ref={ref}
      id="ws-cart-drawer"
      data-lenis-prevent
      className={`${styles.drawer} ${styles.cartDrawer}`}
      aria-labelledby="ws-cart-drawer-title"
      onClose={() => setDrawer("closed")}
      onClick={(e) => e.target === ref.current && setDrawer("closed")}
    >
      <div className={styles.cartDrawerInner}>
        <div className={styles.cartDrawerHead}>
          <h2 id="ws-cart-drawer-title" className={styles.h2}>
            {drawer === "added" && <CheckIcon width={20} height={20} className={styles.cartDrawerCheck} />}
            {title}
          </h2>
          <button type="button" className={styles.iconBtn} aria-label="Close cart" onClick={() => setDrawer("closed")}>
            <CloseIcon width={22} height={22} />
          </button>
        </div>

        {!cart ? (
          <p className={styles.cartDrawerEmpty} role="status">
            {loading ? "Loading your cart…" : `${loadError ?? "We couldn't load your cart."} Please refresh the page to try again.`}
          </p>
        ) : lines.length === 0 ? (
          <div className={styles.cartDrawerEmpty}>
            <p>Nothing in here yet.</p>
            <Link href={shopPath} className={styles.btn} onClick={() => track("MiniCartClick", { event_label: "shop" })}>
              Shop all merch
            </Link>
          </div>
        ) : (
          <>
            <ul className={styles.cartDrawerLines}>
              {lines.map((l) => {
                const max = Math.min(MAX_CART_LINE_QUANTITY, l.inStock ?? MAX_CART_LINE_QUANTITY);
                return (
                  <li key={l.variantId} className={styles.miniLine}>
                    <Link href={`/products/${l.productSlug}/`} className={styles.miniThumb} tabIndex={-1} aria-hidden="true">
                      {l.image && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={l.image.url} alt="" width={84} height={105} loading="lazy" />
                      )}
                    </Link>
                    <div className={styles.miniInfo}>
                      <div className={styles.miniTop}>
                        <Link href={`/products/${l.productSlug}/`} className={styles.miniName} onClick={() => track("MiniCartClick", { event_label: "product", item_id: l.productSlug })}>
                          {l.productName}
                        </Link>
                        <span>{formatMoney(l.lineTotal)}</span>
                      </div>
                      {l.variantLabel && <span className={styles.miniMeta}>{l.variantLabel}</span>}
                      {l.stock === "sold_out" && <span className={styles.miniWarn}>Sold out, please remove</span>}
                      <div className={styles.miniControls}>
                        <div className={`${styles.qtyRow} ${styles.qtySmall}`} role="group" aria-label={`Quantity for ${l.productName}, ${l.variantLabel}`}>
                          <button type="button" className={styles.qtyBtn} aria-label={`Decrease quantity of ${l.productName}`} disabled={busy || l.quantity <= 1} onClick={() => change(l, l.quantity - 1)}>
                            −
                          </button>
                          <output className={styles.qtyValue}>{l.quantity}</output>
                          <button type="button" className={styles.qtyBtn} aria-label={`Increase quantity of ${l.productName}`} disabled={busy || l.quantity >= max} onClick={() => change(l, l.quantity + 1)}>
                            +
                          </button>
                        </div>
                        <button type="button" className={styles.linkBtn} disabled={busy} onClick={() => change(l, 0)}>
                          Remove<span className={styles.srOnly}> {l.productName}</span>
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
            <div className={styles.cartDrawerFoot}>
              {(error || blocked) && (
                <p className={styles.fieldError} role="alert">
                  {error ?? "Remove sold-out items or lower quantities to check out."}
                </p>
              )}
              <p className={styles.miniTotal} role="status">
                <span>
                  Subtotal ({cart.itemCount} {cart.itemCount === 1 ? "item" : "items"})
                </span>
                <span>{formatMoney(cart.subtotal)}</span>
              </p>
              <p className={styles.help}>Shipping, taxes and discount codes at checkout.</p>
              <button type="button" className={`${styles.btn} ${styles.btnBlock}`} onClick={onCheckout} disabled={busy || checkingOut || blocked}>
                {checkingOut ? "Opening secure checkout…" : "Checkout"}
              </button>
              <Link href={cartPath} className={styles.cartDrawerView} onClick={() => track("MiniCartClick", { event_label: "view_cart" })}>
                View full cart
              </Link>
            </div>
          </>
        )}
      </div>
    </dialog>
  );
}

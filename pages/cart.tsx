/* /w-shop/cart/ — full cart (PRD §9).

   Line items with image, option label, quantity stepper and remove; subtotal with a clear
   "shipping and taxes at checkout" notice. Checkout re-validates the cart on the server; if a
   price or stock changed, the shopper sees the updated cart and must press Checkout again.
   Payment happens only on Fourthwall's hosted checkout. No purchase event fires here: a
   purchase is recorded only from a confirmed provider order (PRD §20).

   An empty cart is never a dead end: a panel with next steps (the featured collection, shop all, the
   categories), then real products to pick from. The products are loaded on the server; the cart
   itself is per shopper and loads in the browser, so the HTML holds nothing personal and can be
   cached like the catalog pages. If the catalog can't load, the cart still works without them.
   Analytics per .claude/skills/analytics/analytics.md; no ads (declined). */

import React, { useCallback, useState } from "react";
import Head from "next/head";
import Link from "next/link";
import type { GetServerSideProps } from "next";
import styles from "../components/w-shop/shop.module.css";
import ShopLayout, { ALL_PATH, FEATURED_PATH, SHOP_PATH, categoryPath } from "../components/w-shop/ShopLayout";
import ProductCard from "../components/w-shop/ProductCard";
import { CATEGORIES } from "../lib/w-shop/categories";
import { FEATURED } from "../lib/w-shop/featured";
import type { ShopProductSummary } from "../lib/w-shop/types";
import ShopAnalytics, { EVENT_PREFIX, useShopPageEvents } from "../components/w-shop/ShopAnalytics";
import { useCart, useOnPageRestore, ShopApiError } from "../components/w-shop/CartContext";
import gtagTrigger from "../utilities/events-trigger";
import { getHem } from "../utilities/hashed-email";
import { formatMoney, toMajorString } from "../lib/w-shop/money";
import { MAX_CART_LINE_QUANTITY } from "../lib/w-shop/limits";
import { SHOP_LINKS } from "../lib/w-shop/links";
import type { CartLine } from "../lib/w-shop/types";
import ArrowIcon from "../components/icons/w-shop/icon-arrow";
import CartIcon from "../components/icons/w-shop/icon-cart";

const PAGE_SLUG = "w-shop/cart";
/** Products shown under an empty cart. */
const SUGGESTIONS = 8;

function getCookie(name: string): string {
  if (typeof document === "undefined") return "xxx";
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return parts.pop()?.split(";").shift() || "xxx";
  return "xxx";
}

type Track = (name: string, params?: Record<string, string>) => void;

function Line({ line, track, onMessage }: { line: CartLine; track: Track; onMessage: (m: string, isError?: boolean) => void }) {
  const { setQuantity, remove, busy } = useCart();
  const max = Math.min(MAX_CART_LINE_QUANTITY, line.inStock ?? MAX_CART_LINE_QUANTITY);

  async function change(next: number, action: string) {
    track(action, { variant_id: line.variantId, quantity: String(next) });
    try {
      const cart = next === 0 ? await remove(line.variantId) : await setQuantity(line.variantId, next);
      if (next === 0) {
        track("RemoveFromCart", { variant_id: line.variantId, item_name: line.productName, quantity: String(line.quantity) });
        onMessage(`Removed ${line.productName} from your cart.`);
      } else {
        onMessage(cart.warnings[0] ?? `${line.productName} quantity is now ${next}. Subtotal ${formatMoney(cart.subtotal)}.`, !!cart.warnings[0]);
      }
    } catch (e) {
      onMessage(e instanceof ShopApiError ? e.message : "We couldn't update your cart. Please try again.", true);
    }
  }

  return (
    <li className={styles.line}>
      <Link href={`/products/${line.productSlug}/`} className={styles.lineImg} tabIndex={-1} aria-hidden="true" onClick={() => track("CartItemClick", { variant_id: line.variantId, target: "image" })}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {line.image ? <img src={line.image.url} alt="" width={line.image.width} height={line.image.height} loading="lazy" /> : null}
      </Link>
      <div>
        <h2 className={styles.lineName}>
          <Link href={`/products/${line.productSlug}/`} onClick={() => track("CartItemClick", { variant_id: line.variantId, target: "name" })}>
            {line.productName}
          </Link>
        </h2>
        <p className={styles.lineMeta}>
          {line.variantLabel} · {formatMoney(line.unitPrice)} each
          {line.stock === "sold_out" && <strong className={styles.stockLow}> · Sold out, please remove</strong>}
          {line.inStock !== null && line.stock !== "sold_out" && line.quantity > line.inStock && <strong className={styles.stockLow}> · Only {line.inStock} left</strong>}
        </p>
        <div className={styles.lineControls}>
          <div className={styles.qtyRow} role="group" aria-label={`Quantity for ${line.productName}, ${line.variantLabel}`}>
            <button type="button" className={styles.qtyBtn} aria-label={`Decrease quantity of ${line.productName}`} disabled={busy || line.quantity <= 1} onClick={() => change(line.quantity - 1, "QuantityDecrease")}>
              −
            </button>
            <output className={styles.qtyValue}>{line.quantity}</output>
            <button type="button" className={styles.qtyBtn} aria-label={`Increase quantity of ${line.productName}`} disabled={busy || line.quantity >= max} onClick={() => change(line.quantity + 1, "QuantityIncrease")}>
              +
            </button>
          </div>
          <button type="button" className={styles.linkBtn} disabled={busy} onClick={() => change(0, "RemoveClick")}>
            Remove<span className={styles.srOnly}> {line.productName}</span>
          </button>
        </div>
      </div>
      <p className={styles.lineTotal}>{formatMoney(line.lineTotal)}</p>
    </li>
  );
}

function EmptyCart({ track, suggestions }: { track: Track; suggestions: ShopProductSummary[] }) {
  React.useEffect(() => {
    if (suggestions.length) track("ViewItemList", { item_list_name: "empty_cart", item_count: String(suggestions.length) });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <>
      <div className={styles.emptyCart}>
        <span className={styles.emptyCartIcon} aria-hidden="true">
          <CartIcon width={28} height={28} />
        </span>
        <h2 className={styles.emptyCartTitle}>Your cart is empty</h2>
        <p>Tees, hoodies, caps and mugs are waiting. Browse everything or start with the USA Collection.</p>
        <div className={styles.emptyCartActions}>
          <Link href={ALL_PATH} className={styles.btn} onClick={() => track("ContinueShoppingClick", { source: "empty_cart", event_label: "shop_all" })}>
            Shop all
          </Link>
          <Link href={FEATURED_PATH} className={`${styles.btn} ${styles.btnGhost}`} onClick={() => track("ContinueShoppingClick", { source: "empty_cart", event_label: FEATURED.slug })}>
            {FEATURED.label}
          </Link>
        </div>
        <ul className={styles.chips} aria-label="Shop by category">
          {CATEGORIES.map((c) => (
            <li key={c.slug}>
              <Link href={categoryPath(c.slug)} className={styles.chip} onClick={() => track("CategoryTileClick", { category: c.slug, source: "empty_cart" })}>
                {c.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
      {suggestions.length > 0 && (
        <section className={styles.emptyCartSuggest} aria-labelledby="suggest-title">
          <div className={styles.sectionHead}>
            <h2 id="suggest-title" className={styles.sectionTitle}>
              Fill it up
            </h2>
            <Link href={SHOP_PATH} className={styles.linkArrow} onClick={() => track("SectionLinkClick", { section: "empty_cart" })}>
              Shop home
              <ArrowIcon width={18} height={18} />
            </Link>
          </div>
          <ul className={styles.grid}>
            {suggestions.map((p, i) => (
              <li key={p.id}>
                <ProductCard
                  product={p}
                  position={i + 1}
                  onSelect={(item, position) => track("SelectItem", { item_id: item.id, item_name: item.name, item_list_name: "empty_cart", index: String(position) })}
                />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

function CartBody({ track, suggestions }: { track: Track; suggestions: ShopProductSummary[] }) {
  const { cart, loading, busy, error, checkout } = useCart();
  const [message, setMessage] = useState<{ text: string; isError: boolean } | null>(null);
  const [checkingOut, setCheckingOut] = useState(false);
  const onMessage = useCallback((text: string, isError = false) => setMessage({ text, isError }), []);
  // Back from the hosted checkout (back-forward cache): re-enable Checkout; the provider re-reads the cart.
  useOnPageRestore(() => setCheckingOut(false));

  async function onCheckout() {
    if (!cart) return;
    track("BeginCheckoutClick", { value: toMajorString(cart.subtotal), currency: cart.currency, item_count: String(cart.itemCount) });
    setCheckingOut(true);
    try {
      const { checkoutUrl } = await checkout(cart.subtotal.amountMinor);
      track("BeginCheckout", { value: toMajorString(cart.subtotal), currency: cart.currency, item_count: String(cart.itemCount) });
      window.location.assign(checkoutUrl);
    } catch (e) {
      setCheckingOut(false);
      const msg = e instanceof ShopApiError ? e.message : "We couldn't start checkout. Please try again.";
      setMessage({ text: msg, isError: true });
      track("CheckoutBlocked", { error_code: e instanceof ShopApiError ? e.code : "unknown" });
    }
  }

  // The last known cart (from the previous page) shows at once while the fresh one loads.
  if (loading && !cart) {
    return <p role="status">Loading your cart…</p>;
  }
  if (!cart) {
    return (
      <div className={`${styles.notice} ${styles.noticeError}`} role="alert">
        {error ?? "We couldn't load your cart."} Please refresh the page to try again.
      </div>
    );
  }
  if (cart.lines.length === 0) {
    return <EmptyCart track={track} suggestions={suggestions} />;
  }

  const blocked = cart.lines.some((l) => l.stock === "sold_out" || (l.inStock !== null && l.quantity > l.inStock));

  return (
    <div className={styles.cartLayout}>
      <section aria-label="Items in your cart">
        <div aria-live="polite" role="status">
          {message && <p className={message.isError ? styles.fieldError : styles.help}>{message.text}</p>}
        </div>
        <ul className={styles.lines}>
          {cart.lines.map((l) => (
            <Line key={l.variantId} line={l} track={track} onMessage={onMessage} />
          ))}
        </ul>
      </section>
      <aside className={styles.summary} aria-labelledby="summary-title">
        <h2 id="summary-title" className={styles.legend} style={{ margin: 0 }}>
          Order summary
        </h2>
        <div className={styles.summaryRow}>
          <span>
            Subtotal ({cart.itemCount} {cart.itemCount === 1 ? "item" : "items"})
          </span>
          <span>{formatMoney(cart.subtotal)}</span>
        </div>
        <p className={styles.help}>Shipping, taxes and discount codes at checkout.</p>
        {cart.warnings.map((w) => (
          <p key={w} className={styles.fieldError}>
            {w}
          </p>
        ))}
        <button type="button" className={`${styles.btn} ${styles.btnBlock}`} onClick={onCheckout} disabled={busy || checkingOut || blocked}>
          {checkingOut ? "Opening secure checkout…" : "Checkout"}
        </button>
        {blocked && <p className={styles.fieldError}>Please remove sold-out items or lower quantities to continue.</p>}
        <Link href={SHOP_PATH} className={`${styles.btn} ${styles.btnGhost} ${styles.btnBlock}`} onClick={() => track("ContinueShoppingClick", { source: "cart" })}>
          Continue Shopping
        </Link>
        <Link href={SHOP_LINKS.returns} className={styles.help} onClick={() => track("PolicyClick", { event_label: "returns" })}>
          Shipping, returns &amp; FAQ
        </Link>
      </aside>
    </div>
  );
}

function ViewCartEvent({ track }: { track: Track }) {
  const { cart, loading } = useCart();
  const fired = React.useRef(false);
  React.useEffect(() => {
    if (loading || !cart || fired.current) return;
    fired.current = true;
    track("ViewCart", { item_count: String(cart.itemCount), value: toMajorString(cart.subtotal), currency: cart.currency });
  }, [cart, loading, track]);
  return null;
}

type Props = { suggestions: ShopProductSummary[] };

export default function WShopCartPage({ suggestions }: Props) {
  const track = useCallback((name: string, params: Record<string, string> = {}) => {
    gtagTrigger(`${EVENT_PREFIX}${name}`, { ...params, ppid: getCookie("ppid"), hashed_email: getHem() });
  }, []);
  useShopPageEvents(PAGE_SLUG, track);

  return (
    <>
      <Head>
        <title>Your Cart | Essentially W Shop</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="robots" content="noindex" />
      </Head>
      <ShopAnalytics pageSlug={PAGE_SLUG} track={track}>
        <ShopLayout current="cart" track={track}>
          <ViewCartEvent track={track} />
          <div className={`${styles.container} ${styles.pageTop}`}>
            <div className={styles.sectionHead}>
              <h1 className={styles.h1}>Your cart</h1>
            </div>
            <CartBody track={track} suggestions={suggestions} />
          </div>
        </ShopLayout>
      </ShopAnalytics>
    </>
  );
}

/** Products to pick from under an empty cart, in the shop's own order, in stock only. Never fails the page. */
export const getServerSideProps: GetServerSideProps<Props> = async (ctx) => {
  try {
    const { DEFAULT_CURRENCY } = await import("../lib/w-shop/config");
    const { cacheCatalog } = await import("../lib/w-shop/ssr");
    const { loadStorefront, sortProducts, toSummaries } = await import("../lib/w-shop/listing");
    const store = await loadStorefront(DEFAULT_CURRENCY);
    const suggestions = sortProducts(toSummaries(store.products), "featured")
      .filter((p) => p.available)
      .slice(0, SUGGESTIONS);
    cacheCatalog(ctx);
    return { props: { suggestions } };
  } catch (err) {
    console.error(`[w-shop] cart suggestions unavailable: ${err instanceof Error ? err.message : "unknown"}`);
    return { props: { suggestions: [] } };
  }
};

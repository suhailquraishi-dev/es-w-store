/* Store chrome for Essentially W: announcement bar, header (logo, category pill, search + cart), the newsletter card,
   and the footer (wordmark, tag ribbon, Shop and Customer care links, provider credit). Colors, type and the logo come
   from the "Essentially W" page of the ES design file; the structure is shared with the Essentially Golf store. */

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import localFont from "next/font/local";
import { roboto, robotoCondensed } from "../../utilities/fonts/fonts";
import styles from "./shop.module.css";
import { CartProvider, useCart } from "./CartContext";
import { SHOP_LINKS } from "../../lib/w-shop/links";
import { CATEGORIES } from "../../lib/w-shop/categories";
import type { ShopTrack } from "./ShopAnalytics";
import MiniCart from "./MiniCart";
import Ribbon from "./Ribbon";
import { FEATURED } from "../../lib/w-shop/featured";
import ArrowIcon from "../icons/w-shop/icon-arrow";
import DropsIcon from "../icons/w-shop/icon-drops";
import FreeIcon from "../icons/w-shop/icon-free";
import NewsIcon from "../icons/w-shop/icon-news";
import ArrowWhiteIcon from "../icons/w-shop/icon-arrow-white";
import CartIcon from "../icons/w-shop/icon-cart";
import ChevronIcon from "../icons/w-shop/icon-chevron";
import CloseIcon from "../icons/w-shop/icon-close";
import MenuIcon from "../icons/w-shop/icon-menu";
import SearchIcon from "../icons/w-shop/icon-search";
import Logo from "../icons/w-shop/logo";

/* Roboto and Roboto Condensed reuse the shared next/font/google instances (one module, so server and client
   class hashes match). shop.module.css maps their variables onto --ws-font-body / --ws-font-cond. */
/* The font's hhea metrics (735/265, which macOS uses) and its OS/2 win metrics (998/261, which Windows uses
   because USE_TYPO_METRICS is off) disagree, so Windows sets the display type ~0.13em lower and the hero's em-tuned blocks clip
   the letters. Pinning the hhea values makes every platform lay it out like macOS. */
const acumin = localFont({
  src: "../../public/fonts/Acumin Pro Cond Black.otf",
  weight: "900",
  display: "swap",
  variable: "--ws-font-display",
  declarations: [
    { prop: "ascent-override", value: "73.5%" },
    { prop: "descent-override", value: "26.5%" },
    { prop: "line-gap-override", value: "20%" },
  ],
});

export const SHOP_PATH = "/";
export const CART_PATH = "/cart/";
export const SEARCH_PATH = "/search/";
export const categoryPath = (slug: string) => `/collections/${slug}/`;
export const ALL_PATH = "/collections/all/";
/** The featured Fourthwall collection (lib/w-shop/featured.ts). */
export const FEATURED_PATH = categoryPath(FEATURED.slug);
// The signup page lives on the main ES site, not on this subdomain, so the link must be absolute.
const NEWSLETTER_URL = "https://www.essentiallysports.com/join/wnba/?utm_source=w_shop&utm_medium=shop_footer&utm_campaign=newsletter_signup";

type Current = "home" | "product" | "cart" | "collection" | "search" | "support";

/* ---------- Smooth scroll ---------- */

/** Inertia smooth scrolling for the shop (Lenis). Off when the visitor prefers reduced motion. */
function useSmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let lenis: { raf: (t: number) => void; destroy: () => void } | null = null;
    let frame = 0;
    let cancelled = false;
    import("lenis").then(({ default: Lenis }) => {
      if (cancelled) return;
      lenis = new Lenis({ lerp: 0.1, anchors: true, autoRaf: false });
      const loop = (t: number) => {
        lenis?.raf(t);
        frame = requestAnimationFrame(loop);
      };
      frame = requestAnimationFrame(loop);
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      lenis?.destroy();
    };
  }, []);
}

/** Search forms submit as an in-app navigation (the plain GET form still works without JavaScript), so the
    cart state and header badge carry over instead of starting from nothing on a full page load (QA-011). */
function useSearchSubmit(track: ShopTrack, source?: string) {
  const router = useRouter();
  return (e: React.FormEvent<HTMLFormElement>) => {
    const q = ((new FormData(e.currentTarget).get("q") as string | null) ?? "").trim();
    track("SearchSubmit", { search_term: q, ...(source ? { source } : {}) });
    e.preventDefault();
    void router.push({ pathname: SEARCH_PATH, query: q ? { q } : {} });
  };
}

/* ---------- Header ---------- */

function CartLink({ current, track }: { current: Current; track: ShopTrack }) {
  /* `known` is the fresh count, or the last known one while a page's cart loads, so the badge never blinks
     out between pages (QA-011); null only when nothing is known yet. */
  const { count: known } = useCart();
  const count = known ?? 0;
  const label = known === null ? "Cart" : `Cart, ${count} ${count === 1 ? "item" : "items"}`;
  /* Mini cart on hover (mouse) or keyboard focus, desktop only; never on the cart page itself. */
  const [open, setOpen] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const canHover = () => typeof window !== "undefined" && window.matchMedia("(hover: hover) and (min-width: 1024px)").matches;
  const show = () => {
    if (current === "cart" || !canHover()) return;
    clearTimeout(timer.current);
    if (!open) track("MiniCartOpen", { item_count: String(count) });
    setOpen(true);
  };
  const hide = (delay = 180) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(false), delay);
  };
  useEffect(() => () => clearTimeout(timer.current), []);
  const router = useRouter();
  useEffect(() => {
    const close = () => setOpen(false);
    router.events.on("routeChangeStart", close);
    return () => router.events.off("routeChangeStart", close);
  }, [router.events]);

  return (
    <div
      className={styles.cartWrap}
      onMouseEnter={show}
      onMouseLeave={() => hide()}
      onFocus={show}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && hide(0)}
      onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
    >
      <Link
        href={CART_PATH}
        className={styles.cartLink}
        aria-label={label}
        aria-current={current === "cart" ? "page" : undefined}
        aria-describedby={open ? "ws-mini-cart" : undefined}
        onClick={() => track("NavClick", { event_label: "cart" })}
      >
        <CartIcon width={22} height={22} />
        <span className={styles.cartLabel} aria-hidden="true">
          Cart
        </span>
        {count > 0 && (
          <span className={styles.cartCount} aria-hidden="true">
            {count}
          </span>
        )}
      </Link>
      {open && <MiniCart id="ws-mini-cart" cartPath={CART_PATH} shopPath={SHOP_PATH} track={track} />}
    </div>
  );
}

function SearchToggle({ track, initial }: { track: ShopTrack; initial: string }) {
  const [open, setOpen] = useState(Boolean(initial));
  const input = useRef<HTMLInputElement>(null);
  const onSearch = useSearchSubmit(track);
  useEffect(() => {
    if (open && !initial) input.current?.focus();
  }, [open, initial]);

  const toggle = (
    <button
      type="button"
      className={styles.iconBtn}
      aria-label={open ? "Close search" : "Search the shop"}
      aria-expanded={open}
      aria-controls="ws-search-form"
      onClick={() => {
        setOpen((o) => !o);
        track(open ? "SearchClose" : "SearchOpen");
      }}
    >
      {open ? <CloseIcon width={22} height={22} /> : <SearchIcon width={22} height={22} />}
    </button>
  );
  return (
    <>
      {open && (
        /* Desktop: inline in the pill. Phones: a full-width row under the header bar. */
        <form
          id="ws-search-form"
          role="search"
          action={SEARCH_PATH}
          method="get"
          className={styles.searchForm}
          onSubmit={onSearch}
        >
          <label htmlFor="ws-search" className={styles.srOnly}>
            Search the shop
          </label>
          <span className={styles.searchField}>
            <SearchIcon width={18} height={18} className={styles.searchIcon} />
            <input ref={input} id="ws-search" name="q" type="search" enterKeyHint="search" defaultValue={initial} placeholder="Search tees, hoodies, caps" className={styles.searchInput} autoComplete="off" />
            <button type="submit" className={styles.searchSubmit} aria-label="Search">
              <ArrowWhiteIcon width={16} height={16} />
            </button>
          </span>
        </form>
      )}
      {toggle}
    </>
  );
}

/* ---------- Phone menu ---------- */

/** Side drawer for phones (< 768px; the menu button is hidden from tablet up): search, every category with its picture, cart and help.
    A native modal <dialog>: traps focus, closes on Escape and on the backdrop, returns focus. */
function MenuDrawer({ open, onClose, category, current, track }: { open: boolean; onClose: () => void; category?: string; current: Current; track: ShopTrack }) {
  const ref = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  const { count: known } = useCart();
  const count = known ?? 0;
  const onMenuSearch = useSearchSubmit(track, "menu");

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      document.documentElement.classList.add(styles.noScroll);
    } else if (!open && d.open) {
      d.close();
    }
    if (!open) document.documentElement.classList.remove(styles.noScroll);
  }, [open]);

  useEffect(() => {
    router.events.on("routeChangeStart", onClose);
    return () => {
      router.events.off("routeChangeStart", onClose);
      document.documentElement.classList.remove(styles.noScroll);
    };
  }, [router.events, onClose]);

  const item = (href: string, label: string, slug: string, media: React.ReactNode, sub?: string) => (
    <li key={slug}>
      <Link href={href} className={styles.drawerItem} aria-current={category === slug ? "page" : undefined} onClick={() => track("MenuClick", { event_label: slug })}>
        <span className={styles.drawerThumb} aria-hidden="true">
          {media}
        </span>
        <span className={styles.drawerText}>
          <span className={styles.drawerLabel}>
            {label}
          </span>
          {sub && <span className={styles.drawerSub}>{sub}</span>}
        </span>
        <ChevronIcon width={18} height={18} className={styles.drawerChevron} />
      </Link>
    </li>
  );

  return (
    <dialog
      ref={ref}
      id="ws-menu"
      data-lenis-prevent
      className={styles.drawer}
      aria-label="Shop menu"
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
    >
      <div className={styles.drawerInner}>
        <div className={styles.drawerHead}>
          <Logo title="Essentially W" width={160} height={25} className={styles.drawerLogo} />
          <button type="button" className={styles.iconBtn} aria-label="Close menu" onClick={onClose}>
            <CloseIcon width={22} height={22} />
          </button>
        </div>

        <form role="search" action={SEARCH_PATH} method="get" className={styles.drawerSearch} onSubmit={onMenuSearch}>
          <label htmlFor="ws-menu-search" className={styles.srOnly}>
            Search the shop
          </label>
          <SearchIcon width={20} height={20} />
          <input id="ws-menu-search" name="q" type="search" enterKeyHint="search" placeholder="Search tees, hoodies, caps" autoComplete="off" />
        </form>

        <nav aria-label="Shop categories">
          <p className={styles.drawerHeading}>Shop</p>
          <ul className={styles.drawerList}>
            {item(
              ALL_PATH,
              "Shop all",
              "all",
              <ArrowIcon width={20} height={20} className={styles.drawerArrow} />,
              "Every product in the shop",
            )}
            {item(FEATURED_PATH, FEATURED.label, FEATURED.slug, <span className={styles.drawerStar}>USA</span>, FEATURED.text)}
            {CATEGORIES.map((c) =>
              // eslint-disable-next-line @next/next/no-img-element
              item(categoryPath(c.slug), c.label, c.slug, <img src={c.image.src} alt="" width={48} height={48} loading="lazy" />, c.description),
            )}
          </ul>
        </nav>

        <div className={styles.drawerFoot}>
          <Link href={CART_PATH} className={`${styles.btn} ${styles.btnBlock}`} aria-current={current === "cart" ? "page" : undefined} onClick={() => track("MenuClick", { event_label: "cart" })}>
            View cart{count > 0 ? ` (${count})` : ""}
          </Link>
          <div className={styles.drawerLinks}>
            <Link href={SHOP_LINKS.contact} onClick={() => track("MenuClick", { event_label: "contact" })}>
              Contact support
            </Link>
            <Link href={SHOP_LINKS.returns} onClick={() => track("MenuClick", { event_label: "returns" })}>
              Returns &amp; FAQ
            </Link>
          </div>
        </div>
      </div>
    </dialog>
  );
}

function Header({ current, category, track }: { current: Current; category?: string; track: ShopTrack }) {
  const router = useRouter();
  const q = typeof router.query.q === "string" ? router.query.q : "";
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const headerRef = useRef<HTMLElement>(null);
  // Mark the floating header once the page has scrolled, so CSS can frost it (no re-render).
  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;
    const sync = () => {
      if (window.scrollY > 40) el.setAttribute("data-scrolled", "");
      else el.removeAttribute("data-scrolled");
    };
    sync();
    window.addEventListener("scroll", sync, { passive: true });
    return () => window.removeEventListener("scroll", sync);
  }, []);
  const links = [
    { href: ALL_PATH, label: "Shop all", slug: "all" },
    { href: FEATURED_PATH, label: FEATURED.label, slug: FEATURED.slug as string },
    ...CATEGORIES.map((c) => ({ href: categoryPath(c.slug), label: c.label, slug: c.slug })),
  ];
  return (
    <>
      <header ref={headerRef} className={current === "home" ? `${styles.header} ${styles.headerHome}` : styles.header}>
        <div className={`${styles.container} ${styles.headerInner}`}>
          <button
            type="button"
            className={`${styles.iconBtn} ${styles.menuBtn}`}
            aria-label="Open menu"
            aria-expanded={menuOpen}
            aria-controls="ws-menu"
            onClick={() => {
              setMenuOpen(true);
              track("MenuOpen");
            }}
          >
            <MenuIcon width={22} height={22} />
          </button>
          <Link href={SHOP_PATH} className={styles.logo} onClick={() => track("NavClick", { event_label: "logo" })}>
            <Logo title="Essentially W shop home" width={277} height={43} />
          </Link>
          <nav aria-label="Shop categories" className={styles.navWrap}>
            <div className={styles.pill}>
              <ul className={styles.navList}>
                {links.map((l) => (
                  <li key={l.slug}>
                    <Link href={l.href} className={styles.navLink} aria-current={category === l.slug ? "page" : undefined} onClick={() => track("NavClick", { event_label: l.slug })}>
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </nav>
          <div className={`${styles.pill} ${styles.pillBordered} ${styles.actions}`}>
            <SearchToggle track={track} initial={current === "search" ? q : ""} />
            <CartLink current={current} track={track} />
          </div>
        </div>
      </header>
      {/* Phones and tablets (< 1024px) reach every category from the menu drawer, so there is no strip under the bar. */}
      <MenuDrawer open={menuOpen} onClose={closeMenu} category={category} current={current} track={track} />
    </>
  );
}

/* ---------- Newsletter + footer ---------- */

function Newsletter({ track }: { track: ShopTrack }) {
  return (
    <section className={styles.newsletter} aria-labelledby="ws-news-title">
      <div className={styles.container}>
        <div className={styles.newsCard}>
          <div className={styles.newsCopy}>
            <h2 id="ws-news-title" className={styles.newsTitle}>
              Get the free WNBA newsletter
            </h2>
            <p className={styles.newsText}>Essentially W covers the league, the players and the culture, straight to your inbox.</p>
            <ul className={styles.newsPoints}>
              {[
                { key: "news", Icon: NewsIcon, strong: "WNBA news and stories", rest: " from the Essentially W desk." },
                { key: "drops", Icon: DropsIcon, strong: "First look at new drops", rest: " when new merch lands in the shop." },
                { key: "free", Icon: FreeIcon, strong: "Free to join", rest: " and you can unsubscribe at any time." },
              ].map((p) => (
                <li key={p.key}>
                  <span className={styles.newsIcon} aria-hidden="true">
                    <p.Icon width={20} height={20} />
                  </span>
                  <span>
                    <strong>{p.strong}</strong>
                    {p.rest}
                  </span>
                </li>
              ))}
            </ul>
            <div className={styles.newsActions}>
              <a href={NEWSLETTER_URL} className={styles.btn} onClick={() => track("NewsletterClick", { event_label: "sign_up_free" })}>
                Sign up free
              </a>
            </div>
          </div>
          <div className={styles.newsImage}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/w-shop/hero-crown-tee.webp" alt="" width={1100} height={1087} loading="lazy" decoding="async" />
          </div>
        </div>
      </div>
    </section>
  );
}

/** Customer-care links in the footer: pages on this site, opened in place. */
function FooterLink({ href, children, label, track }: { href: string; children: React.ReactNode; label: string; track: ShopTrack }) {
  return (
    <li>
      <Link href={href} onClick={() => track(label === "contact" ? "SupportClicked" : "FooterClick", { event_label: label })}>
        {children}
      </Link>
    </li>
  );
}

function Footer({ track, newsletter }: { track: ShopTrack; newsletter: boolean }) {
  const year = new Date().getFullYear();
  return (
    <footer className={styles.footer}>
      {newsletter && <Newsletter track={track} />}
      <div className={styles.footerMain}>
        <div className={`${styles.container} ${styles.footerArt}`}>
          <Logo cell="#0b0b0b" width={1312} height={205} />
          <Ribbon />
        </div>
        <div className={`${styles.container} ${styles.footerCols}`}>
          <div>
            <p className={styles.footerText}>The official shop of Essentially W by EssentiallySports.</p>
          </div>
          <nav aria-labelledby="ws-foot-shop">
            <h2 id="ws-foot-shop" className={styles.footerHeading}>
              Shop
            </h2>
            <ul className={styles.footerList}>
              <li>
                <Link href={ALL_PATH} onClick={() => track("FooterClick", { event_label: "shop_all" })}>
                  Shop All
                </Link>
              </li>
              <li>
                <Link href={FEATURED_PATH} onClick={() => track("FooterClick", { event_label: FEATURED.slug })}>
                  {FEATURED.label}
                </Link>
              </li>
              {CATEGORIES.map((c) => (
                <li key={c.slug}>
                  <Link href={categoryPath(c.slug)} onClick={() => track("FooterClick", { event_label: c.slug })}>
                    {c.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-labelledby="ws-foot-care">
            <h2 id="ws-foot-care" className={styles.footerHeading}>
              Customer care
            </h2>
            <ul className={styles.footerList}>
              <FooterLink href={SHOP_LINKS.contact} label="contact" track={track}>Contact Support</FooterLink>
              <FooterLink href={SHOP_LINKS.returns} label="returns" track={track}>Returns &amp; FAQ</FooterLink>
              <FooterLink href={SHOP_LINKS.terms} label="terms" track={track}>Terms of Service</FooterLink>
              <FooterLink href={SHOP_LINKS.privacy} label="privacy" track={track}>Privacy Policy</FooterLink>
            </ul>
          </nav>
        </div>
      </div>
      <div className={styles.footerBase}>
        <div className={`${styles.container} ${styles.footerBottom}`}>
          <span>© {year} Essentially W</span>
          <span>
            Prices in USD ·{" "}
            <a href={SHOP_LINKS.fourthwall} target="_blank" rel="noopener noreferrer" onClick={() => track("FooterClick", { event_label: "powered_by_fourthwall" })}>
              Powered by Fourthwall<span className={styles.srOnly}> (opens in a new tab)</span>
            </a>
          </span>
        </div>
      </div>
    </footer>
  );
}

/* ---------- Layout ---------- */

export default function ShopLayout({
  current,
  category,
  track,
  newsletter,
  children,
}: {
  current: Current;
  category?: string;
  track: ShopTrack;
  /** The newsletter card above the footer: on the homepage only, unless a page says otherwise. */
  newsletter?: boolean;
  children: React.ReactNode;
}) {
  useSmoothScroll();
  return (
    <CartProvider>
      <div className={`${styles.root} ${roboto.variable} ${robotoCondensed.variable} ${acumin.variable}`}>
        <a href="#main" className={styles.skip} onClick={() => track("SkipLinkClick")}>
          Skip to main content
        </a>
        <Link href={FEATURED_PATH} className={styles.announce} onClick={() => track("AnnouncementClick", { event_label: FEATURED.slug })}>
          {FEATURED.announcement}
          <ArrowIcon width={16} height={16} />
        </Link>
        <Header current={current} category={category} track={track} />
        <main id="main" className={styles.main} tabIndex={-1}>
          {children}
        </main>
        <Footer track={track} newsletter={newsletter ?? current === "home"} />
      </div>
    </CartProvider>
  );
}

/* Client cart state for the store: loads /api/w-shop/v1/cart once per page and exposes the
   mutations. Requests are serialized (one in flight at a time) so double clicks can't race.

   Every page renders its own provider, so the cart would start empty on each navigation and the header
   badge would blink out until the request returned (QA-011). The last known cart is kept in memory across
   client-side navigations, and its item count in sessionStorage across reloads; `count` is that known
   value while the fresh cart loads (null only when nothing is known yet).

   When the browser restores a page from its back-forward cache (Back from the hosted checkout), the cart
   is read again, and useOnPageRestore lets a page reset state such as "Opening secure checkout…" (QA-001). */

import React, { createContext, startTransition, useCallback, useContext, useEffect, useRef, useState } from "react";
import type { ApiError, ShopCart } from "../../lib/w-shop/types";

const API = "/api/w-shop/v1";

export class ShopApiError extends Error {
  constructor(
    readonly code: string,
    message: string,
    readonly cart: ShopCart | null = null,
  ) {
    super(message);
  }
}

async function call<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(API + path, {
      ...init,
      credentials: "same-origin",
      headers: init?.body ? { "Content-Type": "application/json" } : undefined,
    });
  } catch {
    throw new ShopApiError("NETWORK", "We couldn't connect. Please check your connection and try again.");
  }
  const json = (await res.json().catch(() => null)) as ({ data?: T } & Partial<ApiError>) | null;
  if (!res.ok || !json || json.error) {
    throw new ShopApiError(json?.error?.code ?? `HTTP_${res.status}`, json?.error?.message ?? "Something went wrong. Please try again.", (json?.data as ShopCart | undefined) ?? null);
  }
  return json.data as T;
}

/** The last cart this tab saw: survives client-side navigations (module scope). */
let lastKnownCart: ShopCart | null = null;
const COUNT_KEY = "gs_cart_count";
function storedCount(): number | null {
  try {
    const v = window.sessionStorage.getItem(COUNT_KEY);
    return v === null ? null : Math.max(0, parseInt(v, 10) || 0);
  } catch {
    return null;
  }
}
function remember(cart: ShopCart) {
  lastKnownCart = cart;
  try {
    window.sessionStorage.setItem(COUNT_KEY, String(cart.itemCount));
  } catch {
    /* storage blocked: the in-memory copy still covers client navigations */
  }
}

/** Runs `cb` when the browser shows this page again from its back-forward cache (e.g. Back from checkout). */
export function useOnPageRestore(cb: () => void) {
  const ref = useRef(cb);
  ref.current = cb;
  useEffect(() => {
    const onShow = (e: PageTransitionEvent) => e.persisted && ref.current();
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, []);
}

type CartState = {
  cart: ShopCart | null;
  /** Item count to show: the fresh cart's, else the last known one while loading; null when unknown. */
  count: number | null;
  loading: boolean;
  busy: boolean;
  error: string | null;
  add: (variantId: string, quantity: number) => Promise<ShopCart>;
  setQuantity: (variantId: string, quantity: number) => Promise<ShopCart>;
  remove: (variantId: string) => Promise<ShopCart>;
  checkout: (expectedSubtotalMinor: number) => Promise<{ checkoutUrl: string; cart: ShopCart }>;
  replace: (cart: ShopCart) => void;
  /** The cart drawer (CartDrawer.tsx): closed, opened from the header, or opened by an add to cart. */
  drawer: "closed" | "open" | "added";
  setDrawer: (state: "closed" | "open" | "added") => void;
};

const Ctx = createContext<CartState | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCartState] = useState<ShopCart | null>(() => lastKnownCart);
  const [savedCount, setSavedCount] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [drawer, setDrawer] = useState<CartState["drawer"]>("closed");
  const queue = useRef<Promise<unknown>>(Promise.resolve());

  const setCart = useCallback((c: ShopCart) => {
    remember(c);
    setCartState(c);
  }, []);

  /* Page loads update the cart as transitions: parts of the page that hydrate later (inside Suspense boundaries)
     read this context, and a plain update arriving before they finish hydrating makes React throw away their
     server HTML ("Suspense boundary received an update before it finished hydrating"). */
  const load = useCallback(() => {
    call<ShopCart>("/cart")
      .then((c) =>
        startTransition(() => {
          setCart(c);
          setError(null);
        }),
      )
      .catch((e: ShopApiError) => startTransition(() => setError(e.message)))
      .finally(() => startTransition(() => setLoading(false)));
  }, [setCart]);

  useEffect(() => {
    // After hydration only, so server and first client render match.
    if (!lastKnownCart) {
      const saved = storedCount();
      if (saved !== null) startTransition(() => setSavedCount(saved));
    }
    load();
  }, [load]);

  // Back from the hosted checkout: the page may be a cached snapshot, so read the cart again.
  useOnPageRestore(load);

  /* Runs mutations one after another. */
  const run = useCallback(<T,>(fn: () => Promise<T>): Promise<T> => {
    const next = queue.current.then(async () => {
      setBusy(true);
      try {
        return await fn();
      } finally {
        setBusy(false);
      }
    });
    queue.current = next.catch(() => undefined);
    return next;
  }, []);

  const mutate = useCallback(
    (path: string, init: RequestInit) =>
      run(async () => {
        try {
          const c = await call<ShopCart>(path, init);
          setCart(c);
          setError(null);
          return c;
        } catch (e) {
          if (e instanceof ShopApiError && e.cart) setCart(e.cart);
          throw e;
        }
      }),
    [run, setCart],
  );

  const value: CartState = {
    cart,
    count: cart ? cart.itemCount : savedCount,
    loading,
    busy,
    error,
    add: (variantId, quantity) => mutate("/cart/items", { method: "POST", body: JSON.stringify({ variantId, quantity }) }),
    setQuantity: (variantId, quantity) => mutate(`/cart/items/${encodeURIComponent(variantId)}`, { method: "PATCH", body: JSON.stringify({ quantity }) }),
    remove: (variantId) => mutate(`/cart/items/${encodeURIComponent(variantId)}`, { method: "DELETE" }),
    checkout: (expectedSubtotalMinor) =>
      run(async () => {
        try {
          return await call<{ checkoutUrl: string; cart: ShopCart }>("/checkout", { method: "POST", body: JSON.stringify({ expectedSubtotalMinor }) });
        } catch (e) {
          if (e instanceof ShopApiError && e.cart) setCart(e.cart);
          throw e;
        }
      }),
    replace: setCart,
    drawer,
    setDrawer,
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart(): CartState {
  const v = useContext(Ctx);
  if (!v) throw new Error("useCart must be used inside <CartProvider>");
  return v;
}

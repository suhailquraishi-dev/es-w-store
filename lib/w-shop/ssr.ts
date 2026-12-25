/* getServerSideProps helpers. Server-only.

   Store pages render real provider data or an honest "store unavailable" state: never mock
   data. Catalog pages are cached at the edge briefly (PRD §15: 5 minutes, served stale while
   revalidating); live prices and stock are re-checked by the cart API before checkout. */

import type { GetServerSidePropsContext } from "next";
import { ShopConfigError } from "./config";
import { FourthwallError } from "./fourthwall";

export type Unavailable = { unavailable: true };

export function cacheCatalog(ctx: GetServerSidePropsContext) {
  ctx.res.setHeader("Cache-Control", "public, s-maxage=300, stale-while-revalidate=600");
}

/** Logs safely and returns the unavailable props, with a 503 so caches and crawlers don't keep it. */
export function unavailable(ctx: GetServerSidePropsContext, err: unknown, route: string): { props: Unavailable } {
  ctx.res.statusCode = 503;
  ctx.res.setHeader("Cache-Control", "no-store");
  const why = err instanceof ShopConfigError || err instanceof FourthwallError ? err.message : err instanceof Error ? err.name : "unknown";
  console.error(`[w-shop] ${route} unavailable: ${why}`);
  return { props: { unavailable: true } };
}

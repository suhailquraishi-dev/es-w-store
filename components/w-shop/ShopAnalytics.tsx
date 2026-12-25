/* The per-page analytics every store page carries (.claude/skills/analytics/analytics.md).
   The page owns `track` (with its inline getCookie, as the checklist requires) and passes it in:
   this file only renders the shared wiring.

   - Realtimely + Numative: added here once, because the store has no ads provider (ads declined).
   - GrowthCode, then <PopulateHem> and <SsoAtScroll> inside <UserProvider newsletterSignup={false}>.
   - useShopPageEvents: PageView once with landing UTMs, GA scroll depth 25/50/75/100 via
     useScrollInfoContext, and the /api/track slug beacons via useSlugScrollTracking. */

import React, { useEffect, useRef } from "react";
import Script from "next/script";
import GrowthCodeScript from "../ranker/GrowthCodeScript";
import PopulateHem from "../ranker/PopulateHem";
import SsoAtScroll from "../ranker/SsoAtScroll";
import { UserProvider } from "../../utilities/contexts/UserProvider";
import { useScrollInfoContext } from "../../utilities/contexts/ScrollInfoProvider";
import { useSlugScrollTracking } from "../../utilities/ranker/useSlugScrollTracking";

export type ShopTrack = (name: string, params?: Record<string, string>) => void;

/** GA event names: WShop<Name>, e.g. WShopAddToCart. */
export const EVENT_PREFIX = "WShop";

export function useShopPageEvents(pageSlug: string, track: ShopTrack, extra: Record<string, string> = {}) {
  const extraKey = JSON.stringify(extra);
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    track("PageView", {
      page: pageSlug,
      utm_source: q.get("utm_source") ?? "",
      utm_medium: q.get("utm_medium") ?? "",
      utm_campaign: q.get("utm_campaign") ?? "",
      utm_content: q.get("utm_content") ?? "",
      ...JSON.parse(extraKey),
    });
  }, [track, pageSlug, extraKey]);

  const scrollInfo = useScrollInfoContext();
  const fired = useRef(new Set<number>());
  useEffect(() => {
    [25, 50, 75, 100].forEach((m) => {
      if (scrollInfo.pageScrollPercent >= m && !fired.current.has(m)) {
        fired.current.add(m);
        track("ScrollDepth", { percent: String(m), page: pageSlug });
      }
    });
  }, [scrollInfo.pageScrollPercent, track, pageSlug]);

  useSlugScrollTracking(pageSlug);
}

export default function ShopAnalytics({ pageSlug, track, children }: { pageSlug: string; track: ShopTrack; children: React.ReactNode }) {
  return (
    <>
      <Script src="https://ua.realtimely.io/script.js" data-site="ESSENT" defer />
      <Script src="https://app.numative.com/numative.js" data-site="59w4te3y4hrb" defer />
      <GrowthCodeScript id={pageSlug} />
      <UserProvider slug={pageSlug} newsletterSignup={false} onSignedIn={() => track("SsoSignIn", { page: pageSlug })}>
        <SsoAtScroll />
        <PopulateHem slug={pageSlug} onResolved={(hemSource) => track("HemResolved", { hem_source: hemSource, page: pageSlug })} />
        {children}
      </UserProvider>
    </>
  );
}

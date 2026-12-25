/* /w-shop/privacy-policy/ — the store's Privacy Policy, hosted on EssentiallySports (copy verbatim from the
   Essentially W store on Fourthwall; see lib/w-shop/policies.ts) so shoppers never leave the site.
   Static page. Analytics per .claude/skills/analytics/analytics.md (via ShopAnalytics + article-style scroll
   checkpoints in PolicyPage); no ads (declined for the shop). */

import React, { useCallback } from "react";
import Head from "next/head";
import type { GetStaticProps } from "next";
import ShopLayout from "../components/w-shop/ShopLayout";
import ShopAnalytics, { EVENT_PREFIX, useShopPageEvents } from "../components/w-shop/ShopAnalytics";
import PolicyPage from "../components/w-shop/PolicyPage";
import gtagTrigger from "../utilities/events-trigger";
import { getHem } from "../utilities/hashed-email";
import type { PolicyDoc } from "../lib/w-shop/policies";
import { SITE_URL } from "../lib/w-shop/site";

const PAGE_SLUG = "w-shop/privacy-policy";
const CANONICAL = `${SITE_URL}/privacy-policy/`;

function getCookie(name: string): string {
  if (typeof document === "undefined") return "xxx";
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return parts.pop()?.split(";").shift() || "xxx";
  return "xxx";
}

export default function WShopPrivacy({ doc }: { doc: PolicyDoc }) {
  /* Every GA event: ppid + hashed_email. */
  const track = useCallback((name: string, params: Record<string, string> = {}) => {
    gtagTrigger(`${EVENT_PREFIX}${name}`, { ...params, ppid: getCookie("ppid"), hashed_email: getHem() });
  }, []);
  useShopPageEvents(PAGE_SLUG, track, { policy: "privacy" });

  return (
    <>
      <Head>
        <title>Privacy Policy | Essentially W Shop</title>
        <meta name="description" content="How the Essentially W shop collects, uses and protects your personal information." />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="canonical" href={CANONICAL} />
      </Head>
      <ShopAnalytics pageSlug={PAGE_SLUG} track={track}>
        <ShopLayout current="support" track={track}>
          <PolicyPage doc={doc} pageSlug={PAGE_SLUG} getPpid={() => getCookie("ppid")} track={track} />
        </ShopLayout>
      </ShopAnalytics>
    </>
  );
}

export const getStaticProps: GetStaticProps<{ doc: PolicyDoc }> = async () => {
  const { POLICIES } = await import("../lib/w-shop/policies");
  return { props: { doc: POLICIES.privacy } };
};

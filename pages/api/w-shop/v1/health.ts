/* GET /api/w-shop/v1/health — liveness plus whether the store is configured.
   When it isn't, `issue` names the failing setting (never its value) and `build` is the
   deployed commit, so a misconfigured preview can be diagnosed without logs. No secrets. */

import type { NextApiRequest, NextApiResponse } from "next";
import { getSessionSecret, getShopConfig, ShopConfigError } from "../../../../lib/w-shop/config";

export default function handler(_req: NextApiRequest, res: NextApiResponse) {
  let configured = true;
  let issue: string | undefined;
  try {
    getShopConfig();
    getSessionSecret();
  } catch (e) {
    configured = false;
    // ShopConfigError messages name only the variable and the rule it broke.
    issue = e instanceof ShopConfigError ? e.message : "configuration error";
  }
  const build = process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7);
  res.setHeader("Cache-Control", "no-store");
  res.status(200).json({ data: { ok: true, configured, ...(issue && { issue }), ...(build && { build }) } });
}

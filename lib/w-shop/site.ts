/* Public origin of the store, used for canonical URLs and structured data. Set NEXT_PUBLIC_SITE_URL in every deployed
   environment: there is no production default, so a missing value can't point search engines at another shop. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, "");

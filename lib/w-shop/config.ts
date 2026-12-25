/* Server-only configuration for the Essentially W merch store. Import from API routes and
   getServerSideProps only: it reads secrets, and none of them may carry NEXT_PUBLIC_.

   Env (see docs/w-shop/README.md):
     FOURTHWALL_STOREFRONT_TOKEN     required, the shop's Storefront token (Settings > For Developers)
     FOURTHWALL_STOREFRONT_BASE_URL  optional, default https://storefront-api.fourthwall.com/v1
     FOURTHWALL_SHOP_DOMAIN          optional, default essentially-w-shop.fourthwall.com (hosted checkout)
     W_SHOP_SESSION_SECRET        required, at least 32 chars; signs the cart cookie
     FOURTHWALL_WEBHOOK_SECRET       for the webhook route: the signing secret Fourthwall shows for the webhook
     W_SHOP_GA4_API_SECRET        optional: a GA4 Measurement Protocol secret, so paid orders reach GA4 as "purchase"
                                     (sent to NEXT_PUBLIC_GA_MEASUREMENT_ID, the site's own GA4 property) */

const DEFAULT_BASE_URL = "https://storefront-api.fourthwall.com/v1";
const DEFAULT_SHOP_DOMAIN = "essentially-w-shop.fourthwall.com";

/** Currencies the store offers. The provider supports more (USD, EUR, CAD, GBP, AUD, NZD, SEK,
    NOK, DKK, PLN, INR, JPY, MYR, SGD, MXN, BRL, CHF), but the PRD says to expose only the ones
    tested end-to-end through checkout. US-first: USD only until others are verified. */
export const SUPPORTED_CURRENCIES = ["USD"] as const;
export type SupportedCurrency = (typeof SUPPORTED_CURRENCIES)[number];
export const DEFAULT_CURRENCY: SupportedCurrency = "USD";

export function isSupportedCurrency(value: unknown): value is SupportedCurrency {
  return typeof value === "string" && (SUPPORTED_CURRENCIES as readonly string[]).includes(value);
}

export class ShopConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ShopConfigError";
  }
}

const HOSTNAME = /^(?=.{1,253}$)([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/;

export type ShopConfig = {
  storefrontToken: string;
  baseUrl: string;
  shopDomain: string;
};

/** Throws ShopConfigError when the storefront isn't configured, so callers fail safely
    (a 503 / "store unavailable" page) instead of serving fake data. */
export function getShopConfig(): ShopConfig {
  const storefrontToken = process.env.FOURTHWALL_STOREFRONT_TOKEN?.trim();
  if (!storefrontToken) throw new ShopConfigError("FOURTHWALL_STOREFRONT_TOKEN is not set");

  const baseUrl = (process.env.FOURTHWALL_STOREFRONT_BASE_URL?.trim() || DEFAULT_BASE_URL).replace(/\/+$/, "");
  // Plain http is allowed only for the local preview API (npm run dev:preview), never in production.
  const localPreview = process.env.NODE_ENV !== "production" && baseUrl.startsWith("http://127.0.0.1:");
  if (!baseUrl.startsWith("https://") && !localPreview) throw new ShopConfigError("FOURTHWALL_STOREFRONT_BASE_URL must be https");

  const shopDomain = (process.env.FOURTHWALL_SHOP_DOMAIN?.trim() || DEFAULT_SHOP_DOMAIN).toLowerCase();
  if (!HOSTNAME.test(shopDomain)) throw new ShopConfigError("FOURTHWALL_SHOP_DOMAIN must be a bare hostname");

  return { storefrontToken, baseUrl, shopDomain };
}

export function getSessionSecret(): string {
  const secret = process.env.W_SHOP_SESSION_SECRET ?? "";
  if (secret.length < 32) throw new ShopConfigError("W_SHOP_SESSION_SECRET must be at least 32 characters");
  return secret;
}

/** The webhook signing secret, or null when the webhook isn't set up yet. */
export function getWebhookSecret(): string | null {
  return process.env.FOURTHWALL_WEBHOOK_SECRET?.trim() || null;
}

/** GA4 Measurement Protocol target, or null when purchases shouldn't be forwarded. */
export function getGa4Target(): { measurementId: string; apiSecret: string } | null {
  const measurementId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim();
  const apiSecret = process.env.W_SHOP_GA4_API_SECRET?.trim();
  return measurementId && apiSecret ? { measurementId, apiSecret } : null;
}

/** The store's public base path in this app. */
export const SHOP_BASE_PATH = "";

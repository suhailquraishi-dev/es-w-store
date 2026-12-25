/* Public, client-safe store links. */

/** Support and legal pages. They are hosted on this site (copy taken verbatim from the
    Essentially W store on Fourthwall, see lib/w-shop/policies.ts), so shoppers never leave the site for them.
    `fourthwall` is the "Powered by Fourthwall" credit in the footer. */
export const SHOP_LINKS = {
  contact: "/contact/",
  terms: "/terms-of-service/",
  privacy: "/privacy-policy/",
  returns: "/returns-faq/",
  fourthwall: "https://fourthwall.com/",
} as const;

/** The store's support inbox, as published in its Terms of Service (Fourthwall's support team receives it and
    forwards anything meant for Essentially W). */
export const SUPPORT_EMAIL = "essentially-w-shop@support.fourthwall.com";

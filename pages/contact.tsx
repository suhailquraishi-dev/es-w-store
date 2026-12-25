/* /w-shop/contact/ — Contact support, hosted on EssentiallySports so shoppers never leave the site.

   The store's support inbox is the one its Terms of Service publish (SUPPORT_EMAIL); Fourthwall's support team
   receives it and forwards anything meant for Essentially W (the store's Privacy Policy). Fourthwall's own
   contact form posts to Fourthwall and can't run here, so this page offers the email (prefilled subject, plus
   copy), what to include for a fast answer, and quick answers taken from the store's Returns & FAQ.

   Static page. Analytics per .claude/skills/analytics/analytics.md (via ShopAnalytics; a click event on every
   link and button). Not article-like prose, so no section checkpoints (item 8). No ads (declined for the shop). */

import React, { useCallback, useState } from "react";
import Head from "next/head";
import Link from "next/link";
import styles from "../components/w-shop/shop.module.css";
import ShopLayout from "../components/w-shop/ShopLayout";
import ShopAnalytics, { EVENT_PREFIX, useShopPageEvents } from "../components/w-shop/ShopAnalytics";
import gtagTrigger from "../utilities/events-trigger";
import { getHem } from "../utilities/hashed-email";
import { SHOP_LINKS, SUPPORT_EMAIL } from "../lib/w-shop/links";
import ArrowIcon from "../components/icons/w-shop/icon-arrow";
import { SITE_URL } from "../lib/w-shop/site";

const PAGE_SLUG = "w-shop/contact";
const CANONICAL = `${SITE_URL}/contact/`;

function getCookie(name: string): string {
  if (typeof document === "undefined") return "xxx";
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return parts.pop()?.split(";").shift() || "xxx";
  return "xxx";
}

const mailto = (subject: string) => `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}`;

/** Topics: each opens an email with a matching subject. */
const TOPICS = [
  { key: "order", label: "My order", subject: "Essentially W order: " },
  { key: "quality", label: "Damaged or quality issue", subject: "Quality issue with my order" },
  { key: "change", label: "Change or cancel an order", subject: "Change or cancel my order" },
  { key: "withdrawal", label: "Right of Withdrawal (EU, EEA, UK)", subject: "Right of Withdrawal" },
  { key: "other", label: "Something else", subject: "Question for Essentially W" },
] as const;

export default function WShopContact() {
  /* Every GA event: ppid + hashed_email. */
  const track = useCallback((name: string, params: Record<string, string> = {}) => {
    gtagTrigger(`${EVENT_PREFIX}${name}`, { ...params, ppid: getCookie("ppid"), hashed_email: getHem() });
  }, []);
  useShopPageEvents(PAGE_SLUG, track);
  const [copied, setCopied] = useState<"idle" | "done" | "failed">("idle");

  async function copyEmail() {
    track("SupportEmailCopy");
    try {
      await navigator.clipboard.writeText(SUPPORT_EMAIL);
      setCopied("done");
    } catch {
      setCopied("failed");
    }
    window.setTimeout(() => setCopied("idle"), 2500);
  }

  return (
    <>
      <Head>
        <title>Contact Support | Essentially W Shop</title>
        <meta name="description" content="Questions about an order, sizing, shipping or a product? Email the Essentially W shop support team." />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="canonical" href={CANONICAL} />
      </Head>
      <ShopAnalytics pageSlug={PAGE_SLUG} track={track}>
        <ShopLayout current="support" track={track}>
          <div className={`${styles.container} ${styles.policy}`}>
            <header className={styles.policyHead}>
              <p className={styles.policyKicker}>Customer care</p>
              <h1 className={styles.h1}>Contact support</h1>
              <p className={styles.policyLead}>Questions about an order, sizing, shipping or a product? Email our support team and we&apos;ll help you sort it out.</p>
            </header>

            <section className={styles.contactCard} aria-labelledby="contact-email">
              <h2 id="contact-email" className={styles.legend}>
                Email support
              </h2>
              <p className={styles.contactEmail}>{SUPPORT_EMAIL}</p>
              <div className={styles.emptyCartActions}>
                <a href={mailto("Question for Essentially W")} className={styles.btn} onClick={() => track("SupportEmailClick", { event_label: "primary" })}>
                  Email support
                </a>
                <button type="button" className={`${styles.btn} ${styles.btnGhost}`} onClick={copyEmail}>
                  {copied === "done" ? "Copied" : "Copy email"}
                </button>
              </div>
              <p className={styles.help} role="status" aria-live="polite">
                {copied === "done" ? "Email address copied." : copied === "failed" ? `Couldn't copy. The address is ${SUPPORT_EMAIL}.` : ""}
              </p>

              <h3 className={styles.legend}>Or pick a topic</h3>
              <ul className={styles.contactTopics}>
                {TOPICS.map((t) => (
                  <li key={t.key}>
                    <a href={mailto(t.subject)} className={styles.chip} onClick={() => track("SupportTopicClick", { event_label: t.key })}>
                      {t.label}
                    </a>
                  </li>
                ))}
              </ul>
            </section>

            <section className={styles.contactGrid} aria-label="Before you write">
              <div className={styles.contactPanel}>
                <h2 className={styles.legend}>Include these for a fast answer</h2>
                <ul>
                  <li>Your order number and the email you used at checkout.</li>
                  <li>For a print error or quality issue: clear photos of the product on a flat, well-lit surface, with the tag and the error clearly shown.</li>
                  <li>What you&apos;d like us to do, for example a replacement or a refund.</li>
                </ul>
              </div>
              <div className={styles.contactPanel}>
                <h2 className={styles.legend}>Quick answers</h2>
                <ul>
                  <li>
                    <strong>Change or cancel an order:</strong> use the link in your confirmation email. You can edit your order for a short time after you place it, until it goes to production.
                  </li>
                  <li>
                    <strong>Quality issues:</strong> you have 30 days after you receive your order to tell us. Products are made to order, so general and sizing returns aren&apos;t accepted unless statutory rights apply.
                  </li>
                  <li>
                    <strong>EU, EEA and UK:</strong> to withdraw from an order, email us with &ldquo;Right of Withdrawal&rdquo; in the subject.
                  </li>
                </ul>
                <Link href={SHOP_LINKS.returns} className={styles.linkArrow} onClick={() => track("PolicyClick", { event_label: "returns_from_contact" })}>
                  Read the full Returns &amp; FAQ
                  <ArrowIcon width={18} height={18} />
                </Link>
              </div>
            </section>

            <p className={styles.contactNote}>
              Orders are handled by our merchant of record and merchandising partner, Fourthwall, so messages to this address are answered by Fourthwall&apos;s support team, which passes anything meant for us
              to Essentially W. See our{" "}
              <Link href={SHOP_LINKS.privacy} onClick={() => track("PolicyClick", { event_label: "privacy_from_contact" })}>
                Privacy Policy
              </Link>{" "}
              and{" "}
              <Link href={SHOP_LINKS.terms} onClick={() => track("PolicyClick", { event_label: "terms_from_contact" })}>
                Terms of Service
              </Link>
              .
            </p>
          </div>
        </ShopLayout>
      </ShopAnalytics>
    </>
  );
}

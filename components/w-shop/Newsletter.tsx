/* The Essentially W newsletter card on the homepage (Figma 3506:7660), after the main site's signup page (/join/wnba/):
   the email form on the left, a sample issue on the right whose "Picked for you" line follows the team you tap.

   The form posts to the same signup endpoint as that page, through the rewrite in next.config.js. If it can't be
   reached, the message links to the page itself, which is also where the form goes without JavaScript. */

import React, { useEffect, useRef, useState } from "react";
import styles from "./shop.module.css";
import type { ShopTrack } from "./ShopAnalytics";
import ArrowWhiteIcon from "../icons/w-shop/icon-arrow-white";
import Logo from "../icons/w-shop/logo";

const ES = "https://www.essentiallysports.com";
const UTM = { utm_source: "w_shop", utm_medium: "shop_footer", utm_campaign: "newsletter_signup" };
const JOIN_URL = `${ES}/join/wnba/?${new URLSearchParams(UTM)}`;
const SUBSCRIBE_API = "/api/welcome-flow/subscribe/";
const TIMEOUT_MS = 10000;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
/** The figure on the signup page; update the two together. */
const FANS = "94,044";

const TEAMS = [
  { key: "aces", name: "Aces", full: "Las Vegas Aces" },
  { key: "liberty", name: "Liberty", full: "New York Liberty" },
  { key: "fever", name: "Fever", full: "Indiana Fever" },
  { key: "lynx", name: "Lynx", full: "Minnesota Lynx" },
  { key: "mercury", name: "Mercury", full: "Phoenix Mercury" },
  { key: "dream", name: "Dream", full: "Atlanta Dream" },
];

const CONTENTS = [
  ["Breaking", "Be the first ones to know"],
  ["Game Analysis", "More than what the scoreboard tells you"],
  ["Player Features", "Get to know the players, not just the game"],
];

type Status = "idle" | "sending" | "created" | "exists" | "invalid" | "failed";

function Crest({ team, size }: { team: string; size: number }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/w-shop/team-${team}.webp`} alt="" width={size} height={size} loading="lazy" decoding="async" className={styles.newsCrest} />;
}

function SignupForm({ track }: { track: ShopTrack }) {
  const [status, setStatus] = useState<Status>("idle");
  const input = useRef<HTMLInputElement>(null);
  const trap = useRef<HTMLInputElement>(null);
  const done = status === "created" || status === "exists";

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === "sending") return;
    const email = (input.current?.value ?? "").trim().toLowerCase();
    if (!EMAIL.test(email)) {
      setStatus("invalid");
      input.current?.focus();
      return;
    }
    if (trap.current?.value) return; // Only a bot fills the hidden field.
    setStatus("sending");
    const abort = new AbortController();
    const timer = window.setTimeout(() => abort.abort(), TIMEOUT_MS);
    let result: Status = "failed";
    try {
      const res = await fetch(SUBSCRIBE_API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, newsletter: "wnba", utm: UTM }),
        signal: abort.signal,
      });
      const data = await res.json().catch(() => null);
      if (res.ok && (data?.status === "created" || data?.status === "exists")) result = data.status;
    } catch {
      // Offline, blocked or timed out: "failed" below offers the signup page instead.
    }
    window.clearTimeout(timer);
    setStatus(result);
    track("NewsletterSubmit", { event_label: result });
  };

  return (
    <form className={styles.newsForm} action={JOIN_URL} method="get" onSubmit={submit} noValidate>
      {!done && (
        <>
          <label htmlFor="ws-news-email" className={styles.newsLabel}>
            Your email
          </label>
          <div className={styles.newsRow}>
            {/* No `name`: without JavaScript the address must not end up in a URL. */}
            <input
              ref={input}
              id="ws-news-email"
              type="email"
              autoComplete="email"
              autoCapitalize="none"
              spellCheck={false}
              enterKeyHint="go"
              placeholder="Type your email..."
              className={styles.newsInput}
              readOnly={status === "sending"}
              aria-invalid={status === "invalid" || undefined}
              aria-describedby="ws-news-status ws-news-consent"
              onChange={() => status !== "idle" && status !== "sending" && setStatus("idle")}
            />
            <input ref={trap} type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" className={styles.srOnly} />
            <button type="submit" className={styles.newsSubmit} aria-disabled={status === "sending" || undefined}>
              {status === "sending" ? "Subscribing" : "Subscribe for free"}
              <ArrowWhiteIcon width={18} height={18} />
            </button>
          </div>
        </>
      )}
      <div id="ws-news-status" role="status">
        {status === "invalid" && <p className={styles.newsError}>Check your email. It looks like it&apos;s missing an @ or a dot.</p>}
        {status === "failed" && (
          <p className={styles.newsError}>
            We couldn&apos;t sign you up just now. Try again, or{" "}
            <a href={JOIN_URL} onClick={() => track("NewsletterClick", { event_label: "signup_page" })}>
              use our signup page
            </a>
            .
          </p>
        )}
        {done && <p className={styles.newsDone}>{status === "created" ? "You're in. Look for Essentially W in your inbox." : "You're already subscribed. See you in your inbox."}</p>}
      </div>
      {!done && (
        <p id="ws-news-consent" className={styles.newsConsent}>
          Free. Unsubscribe anytime. By subscribing you agree to our{" "}
          <a href={`${ES}/terms-of-use/`} target="_blank" rel="noopener">
            Terms
          </a>{" "}
          and{" "}
          <a href={`${ES}/privacy-policy/`} target="_blank" rel="noopener">
            Privacy Policy
          </a>
          .
        </p>
      )}
    </form>
  );
}

function SampleIssue({ track }: { track: ShopTrack }) {
  const [team, setTeam] = useState(TEAMS[0]);
  // Set in the browser: the server's day can differ from the reader's.
  const [today, setToday] = useState("");
  useEffect(() => setToday(new Date().toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })), []);
  return (
    <div className={styles.newsSample}>
      <p className={styles.newsOverline}>Your daily briefing, collated just for you</p>
      <div className={styles.newsIssue}>
        <div className={styles.newsMast}>
          <div className={styles.newsMastTop}>
            <Logo title="Essentially W" width={115} height={18} />
            <span>{today}</span>
          </div>
          <p className={styles.newsIssueTitle}>The whole of W, In just 5 mins</p>
        </div>
        <ol className={styles.newsContents}>
          {CONTENTS.map(([name, what], i) => (
            <li key={name}>
              <span aria-hidden="true">0{i + 1}</span>
              <div>
                <strong>{name}</strong>
                <p>{what}</p>
              </div>
            </li>
          ))}
        </ol>
        <div className={styles.newsPick}>
          <p className={styles.newsOverline}>Picked for you</p>
          <p className={styles.newsPickTeam} aria-live="polite">
            <Crest team={team.key} size={32} />
            More {team.name} your way
          </p>
        </div>
        <p className={styles.newsIssueFoot}>Every Day. Free</p>
      </div>
      <div>
        <p id="ws-news-teams" className={styles.newsAsk}>
          Tap your team to see what we&apos;d surface
        </p>
        <div className={styles.newsTeams} role="group" aria-labelledby="ws-news-teams">
          {TEAMS.map((t) => (
            <button
              key={t.key}
              type="button"
              className={styles.newsTeam}
              aria-label={t.full}
              aria-pressed={t.key === team.key}
              onClick={() => {
                setTeam(t);
                track("NewsletterTeam", { event_label: t.key });
              }}
            >
              <Crest team={t.key} size={36} />
            </button>
          ))}
          <span className={styles.newsMore}>+9 more</span>
        </div>
      </div>
    </div>
  );
}

export default function Newsletter({ track }: { track: ShopTrack }) {
  return (
    <section className={styles.newsletter} aria-labelledby="ws-news-title">
      <div className={styles.container}>
        <div className={styles.newsCard}>
          <div className={styles.newsCopy}>
            <p className={styles.newsProof}>
              <span className={styles.newsProofCrests}>
                {TEAMS.slice(0, 3).map((t) => (
                  <Crest key={t.key} team={t.key} size={28} />
                ))}
              </span>
              <span>
                Loved by <strong>{FANS}</strong> W Fans
              </span>
            </p>
            <h2 id="ws-news-title" className={styles.newsTitle}>
              Know the W <span aria-hidden="true">🏀</span> First, <br />
              Every Morning.
            </h2>
            <p className={styles.newsText}>Every WNBA move as it happens, the players as they really are, and the games as the pros see them.</p>
            <SignupForm track={track} />
          </div>
          <SampleIssue track={track} />
        </div>
      </div>
    </section>
  );
}

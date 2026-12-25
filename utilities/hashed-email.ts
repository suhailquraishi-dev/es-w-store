import { useEffect, useRef, useState } from "react";
import { useUserContext } from "./contexts/UserProvider";
import { sha256 } from "./encrypter";
import { EmailSource, pollDataLayerForGcHem } from "./es-email";
import { checkNewsletterUser, isUserWithEmail } from "./article-revamp/is-user-with-email";
import { initVoltaxUserMetadata } from "./stn/voltax-user-metadata";

declare global {
  interface Window {
    esEmail?: string;
    esUserId?: string;
  }
}

export type HashedEmailUtmParams = {
  utm_medium: string | null;
  email_hash: string | null;
  hashed_email: string | null;
};

const EMPTY_UTM: HashedEmailUtmParams = {
  utm_medium: null,
  email_hash: null,
  hashed_email: null,
};

function getCookie(name: string) {
  if (typeof document === "undefined") return "xxx";
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return parts.pop()?.split(";").shift() || "xxx";
  return "xxx";
}

function readUtmParamsFromUrl(): HashedEmailUtmParams {
  if (typeof window === "undefined") return EMPTY_UTM;
  const query = new URLSearchParams(window.location.search);
  return {
    utm_medium: query.get("utm_medium") || null,
    email_hash: query.get("email_hash") || null,
    hashed_email: query.get("hashed_email") || null,
  };
}

/** Current hashed email for GA `hashed_email`. Empty / unknown reads as "xxx", same as ppid. */
export function getHem(): string {
  if (typeof window === "undefined") return "xxx";
  if (window.esEmail) return window.esEmail;
  const { email_hash, hashed_email } = readUtmParamsFromUrl();
  return email_hash || hashed_email || "xxx";
}

/**
 * Resolves `window.esEmail` (same sources as the article slug page).
 * Pass `utmParams` from SSR when available (slug). Trivia can omit it and
 * the query string is read on the client.
 */
/** Where the HEM came from on this visit: the stored / looked-up sources, plus a newsletter
    link's hash ("newsletter_utm") and GrowthCode's gc_hem found on this visit ("gc"). */
export type HemSource = Exclude<EmailSource, ""> | "newsletter_utm" | "gc";

export function usePopulateHashedEmail(
  slug: string,
  utmParams?: HashedEmailUtmParams,
  /** Called once, after window.esEmail is set (optional; e.g. a page's own GA event). */
  onResolved?: (source: HemSource) => void,
) {
  const userContext = useUserContext();
  const emailPopulatedRef = useRef(false);
  const onResolvedRef = useRef(onResolved);
  onResolvedRef.current = onResolved;
  const [uweObject, setUweObject] = useState<any>(null);
  const [neObject, setNeObject] = useState<any>(null);
  const [clientUtmParams, setClientUtmParams] = useState<HashedEmailUtmParams>(
    utmParams ?? EMPTY_UTM,
  );

  const resolvedUtm = utmParams ?? clientUtmParams;

  useEffect(() => {
    initVoltaxUserMetadata();
    if (!utmParams) setClientUtmParams(readUtmParamsFromUrl());
  }, [utmParams]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    if (!window.esUserId) {
      //@ts-ignore
      window.esUserId = getCookie("ppid");
      if (window.esUserId && window.esUserId !== "xxx") {
        isUserWithEmail(slug, window.esUserId).then((data) => setUweObject(data));
        checkNewsletterUser(slug, window.esUserId).then((data) => setNeObject(data));
      }
    }
  }, [slug]);

  useEffect(() => {
    if (emailPopulatedRef.current || !window.esUserId) return;

    let [email, source]: [string, EmailSource] = ["", ""];

    const populatedNewsletterHem = localStorage.getItem("populated_newsletter_hem");
    if (populatedNewsletterHem) {
      email = populatedNewsletterHem;
      source = "newsletter_stored";
    } else {
      const populatedGcHem = localStorage.getItem("populated_gc_hem");
      if (populatedGcHem) {
        email = populatedGcHem;
        source = "gc_stored";
      } else {
        if (userContext?.user?.email) {
          email = userContext.user.email;
          source = "sso";
        } else if (neObject?.email) {
          email = neObject.email;
          source = "newsletter";
        } else if (uweObject) {
          const athenaEmail =
            uweObject?.hashed_email || uweObject?.newsletter_mail || uweObject?.enrich_email;
          if (athenaEmail) {
            email = athenaEmail;
            source = "athena";
          }
        }
      }
    }

    if (email) {
      emailPopulatedRef.current = true;
      const resolvedSource = source as Exclude<EmailSource, "">;
      if (source === "newsletter_stored" || source === "gc_stored") {
        window.esEmail = email;
        onResolvedRef.current?.(resolvedSource);
      } else {
        sha256(email).then((hashed) => {
          window.esEmail = hashed;
          onResolvedRef.current?.(resolvedSource);
        });
      }
    } else if (resolvedUtm.utm_medium === "newsletter") {
      const hem = resolvedUtm.email_hash || resolvedUtm.hashed_email;
      if (hem) {
        emailPopulatedRef.current = true;
        window.esEmail = hem;
        localStorage.setItem("populated_newsletter_hem", hem);
        onResolvedRef.current?.("newsletter_utm");
      }
    } else {
      return pollDataLayerForGcHem((hem) => {
        emailPopulatedRef.current = true;
        window.esEmail = hem;
        localStorage.setItem("populated_gc_hem", hem);
        onResolvedRef.current?.("gc");
      });
    }
  }, [userContext, uweObject, neObject, resolvedUtm]);
}

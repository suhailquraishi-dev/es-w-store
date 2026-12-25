/** Voltax / STN external user metadata — https://developer.voltax.io/docs/external-user-metadata */

import type { VoltaxPlayer } from "./voltax-types";

export const MM_BC_USER_SHA_COOKIE = "mm_bc_user_sha";

let integrationInitialized = false;
let lastSyncedEmailSha = "";

function setHashedEmailCookie(emailSha: string) {
  document.cookie = `${MM_BC_USER_SHA_COOKIE}=${encodeURIComponent(emailSha)};path=/;max-age=31536000;SameSite=Lax`;
}

function metadataFromEmailSha(emailSha: string) {
  return { e: emailSha };
}

function applyMetadataToPlayer(player: VoltaxPlayer | undefined, emailSha: string) {
  player?.setUserMetadata?.(metadataFromEmailSha(emailSha));
}

/** STN reports accept one publisher param, 50 characters max. */
function utmMediumParam(): string | null {
  const medium = new URLSearchParams(window.location.search).get("utm_medium")?.trim();
  if (!medium) return null;
  return medium.slice(0, 50);
}

function applyPublisherParam(player: VoltaxPlayer | undefined) {
  const medium = utmMediumParam();
  if (!medium) return;
  player?.setPublisherParam?.(medium);
}

export function syncVoltaxHashedEmail(emailSha?: string) {
  if (typeof window === "undefined") return;

  const hem = emailSha || window.esEmail;
  if (!hem) return;

  setHashedEmailCookie(hem);

  const players = window.voltax?.getAllPlayersOnPage?.() ?? [];
  for (const player of players) {
    applyMetadataToPlayer(player, hem);
  }

  lastSyncedEmailSha = hem;
}

function onVoltaxPlayerLoaded(event: Event) {
  const customEvent = event as CustomEvent<{ player?: VoltaxPlayer }>;
  const player = customEvent.detail?.player;
  applyPublisherParam(player);

  const hem = window.esEmail;
  if (!hem) return;

  applyMetadataToPlayer(player, hem);
  setHashedEmailCookie(hem);
  lastSyncedEmailSha = hem;
}

function installEsEmailHook() {
  const descriptor = Object.getOwnPropertyDescriptor(window, "esEmail");
  if (descriptor?.get && descriptor?.set) {
    return;
  }

  let current: string | undefined = window.esEmail;

  try {
    Object.defineProperty(window, "esEmail", {
      configurable: true,
      enumerable: true,
      get() {
        return current;
      },
      set(value: string | undefined) {
        current = value;
        if (value && value !== lastSyncedEmailSha) {
          syncVoltaxHashedEmail(value);
        }
      },
    });
  } catch {
    /* property may be non-configurable in some environments */
  }
}

/** Register once globally before STN embed scripts load. */
export function initVoltaxUserMetadata() {
  if (typeof window === "undefined" || integrationInitialized) return;
  integrationInitialized = true;

  window.addEventListener("voltaxPlayerLoaded", onVoltaxPlayerLoaded);
  installEsEmailHook();

  const players = window.voltax?.getAllPlayersOnPage?.() ?? [];
  for (const player of players) {
    applyPublisherParam(player);
  }

  if (window.esEmail) {
    syncVoltaxHashedEmail(window.esEmail);
  }
}

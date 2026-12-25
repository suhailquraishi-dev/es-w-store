/** Shared Voltax / STN runtime types (window.voltax from embed script). */

export type VoltaxPlayer = {
  setUserMetadata?: (metadata: Record<string, string>) => void;
  setPublisherParam?: (value: string | number | boolean) => void;
  destroyPlayer?: () => void;
  hidePlayer?: () => void;
};

export type VoltaxRuntime = {
  getAllPlayersOnPage?: () => VoltaxPlayer[];
};

declare global {
  interface Window {
    voltax?: VoltaxRuntime;
  }
}

export {};

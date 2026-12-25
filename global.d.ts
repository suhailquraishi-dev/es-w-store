export {};

declare global {
  interface Window {
    // Google tag queue (set up in pages/_app.tsx)
    dataLayer: any[];
    gtag?: (...args: any[]) => void;
  }
}

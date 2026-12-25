import type { AppProps } from "next/app";
import Script from "next/script";
import { useRouter } from "next/router";
import { useEffect } from "react";
import { ScrollInfoProvider } from "../utilities/contexts/ScrollInfoProvider";
import "../styles/globals.css";

const GA_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
// Microsoft Clarity (heatmaps, scroll maps, session recordings). Off until this shop has its own project ID, so its sessions don't mix with another shop's.
const CLARITY_ID = process.env.NEXT_PUBLIC_CLARITY_ID;

export default function App({ Component, pageProps }: AppProps) {
  const router = useRouter();

  // One GA page_view per client-side route change (the first one is sent by the config call below).
  useEffect(() => {
    if (!GA_ID) return;
    const onRoute = (url: string) => {
      // @ts-ignore
      window.gtag?.("config", GA_ID, { page_path: url, page_location: window.location.href, page_title: document.title });
    };
    router.events.on("routeChangeComplete", onRoute);
    return () => router.events.off("routeChangeComplete", onRoute);
  }, [router.events]);

  return (
    <>
      {GA_ID && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
          <Script id="gtag-init" strategy="afterInteractive">
            {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
window.gtag = gtag;
gtag('js', new Date());
gtag('config', '${GA_ID}', { page_path: window.location.pathname });`}
          </Script>
        </>
      )}
      {CLARITY_ID && (
        <Script id="clarity-init" strategy="afterInteractive">
          {`(function(c,l,a,r,i,t,y){
c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
})(window, document, "clarity", "script", "${CLARITY_ID}");`}
        </Script>
      )}
      {/* gtag() is called by the shop's event helpers; define a no-op queue before GA loads. */}
      <Script id="gtag-stub" strategy="beforeInteractive">
        {`window.dataLayer = window.dataLayer || []; window.gtag = window.gtag || function(){ window.dataLayer.push(arguments); };`}
      </Script>
      <ScrollInfoProvider msDelay={50}>
        <Component {...pageProps} />
      </ScrollInfoProvider>
    </>
  );
}

/* Slug-page scroll beacons (pages/[slug]) for ranker pages: /api/track scrollDepth at 0 and
   every 10%, and the pageload section event. middleware.ts forwards them to the
   es-scroll-events / section-scroll streams, as for articles. */

import { useEffect } from "react";
import { markScrollEvent, markSectionScrollEvent } from "../article-revamp/mark-events";

export function useSlugScrollTracking(slug: string) {
  useEffect(() => {
    markScrollEvent(slug, 0);
    markSectionScrollEvent(slug, "pageload", "non-amp");
    const sent = new Set<number>();
    let pending = false;
    const update = () => {
      const maxScroll = document.body.scrollHeight - document.documentElement.clientHeight;
      const percent = Math.round(maxScroll <= 0 ? 0 : ((window.scrollY || 0) * 100) / maxScroll);
      if (percent !== 0 && percent % 10 === 0 && !sent.has(percent)) {
        sent.add(percent);
        markScrollEvent(slug, percent);
      }
    };
    const onScroll = () => {
      if (pending) return;
      pending = true;
      requestAnimationFrame(() => {
        update();
        pending = false;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [slug]);
}

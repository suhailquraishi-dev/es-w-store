/* Slug-page scroll checkpoints (components/article-revamp/body/scroll-div) for ranker pages:
   an invisible marker that, once on screen, fires the article's GA event and /api/track
   scrollSection beacon ("End of Para 1", "Hit second subheading", "End of Article"), plus ppid. */

import React, { useRef } from "react";
import ViewportWrapper from "../../utilities/viewport-wrapper";
import gtagTrigger from "../../utilities/events-trigger";
import { markSectionScrollEvent } from "../../utilities/article-revamp/mark-events";

/** The article's name for the checkpoint after paragraph n (articles mark 1, 3, 5, 7, 9). */
export const paraCheckpoint = (n: number) => `End of ${n < 5 ? "P" : "p"}ara ${n}`;

/** True for the paragraphs an article marks. */
export const isMarkedPara = (n: number) => n <= 9 && n % 2 === 1;

export default function ScrollCheckpoint({ name, slug, getPpid }: { name: string; slug: string; getPpid?: () => string }) {
  const fired = useRef(false);
  return (
    <ViewportWrapper
      getNode={(ref: React.Ref<HTMLDivElement>) => <div ref={ref} data-checkpoint={name} style={{ margin: -1 }} />}
      onEnterViewport={() => {
        if (fired.current) return;
        fired.current = true;
        gtagTrigger(name, { event_category: slug, ppid: getPpid?.() ?? "xxx" });
        markSectionScrollEvent(slug, name, "non-amp");
      }}
    />
  );
}

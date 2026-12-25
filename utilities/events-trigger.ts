/** Run after the next paint so click/tap handlers stay short (better INP). */
const deferAfterPaint = (fn: () => void) => {
  if (typeof window === "undefined") return;
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      fn();
    });
  });
};

const gtagTrigger = (eventName: string, map: { [key: string]: string }) => {
  deferAfterPaint(() => {
    //@ts-ignore
    gtag("event", eventName, map);
  });
};

export default gtagTrigger;

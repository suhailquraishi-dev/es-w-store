/* GrowthCode identity script on ranker pages: the same property (pid) and newsletter flag
   as the newsletter join pages (pages/join/[newsletter]). */

import Script from "next/script";

const GROWTHCODE_PID = "3551Y5P";

export default function GrowthCodeScript({ id }: { id: string }) {
  return (
    <Script
      id={`${id}-growthcode`}
      strategy="afterInteractive"
      dangerouslySetInnerHTML={{
        __html: `
          var _gcio = window._gcio = window._gcio || [];
          var pid = "${GROWTHCODE_PID}";
          var nl = true;
          (function() {
            var u = "//s.cdn.gcprivacy.net/";
            _gcio.push(['pid', pid]);
            _gcio.push(['nl', nl]);
            var d = document, g = d.createElement('script'),
            s = d.getElementsByTagName('script')[0];
            g.type = 'text/javascript'; g.async = true; g.src = u + 'gcid_s.min.js';
            if (s && s.parentNode) s.parentNode.insertBefore(g, s);
            else (d.head || d.documentElement).appendChild(g);
          })();
        `,
      }}
    />
  );
}

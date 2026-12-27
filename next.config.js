/** @type {import('next').NextConfig} */
module.exports = {
  reactStrictMode: true,
  trailingSlash: true,
  images: { domains: ["image-cdn.essentiallysports.com"] },
  // Shared ES analytics (scroll beacons in utilities/article-revamp/mark-events.ts) post to /api/track,
  // which lives on the main site. Proxy it there so the shop keeps reporting into the same pipeline.
  async rewrites() {
    return [
      { source: "/api/track/", destination: "https://www.essentiallysports.com/api/track/" },
      // Newsletter signup (components/w-shop/Newsletter.tsx): the endpoint behind /join/wnba/.
      { source: "/api/welcome-flow/subscribe/", destination: "https://www.essentiallysports.com/api/welcome-flow/subscribe/" },
    ];
  },
};

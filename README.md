# es-w-store

Essentially W merch store (Next.js 14, pages router), backed by the Fourthwall Storefront API. Built from
`es-golf-merchandise`, with branding from the "Essentially W" page of the ES design file.

## Run it

Without any keys, using a saved copy of the real catalog:

```bash
npm install
npm run dev:preview
```

Browsing, search and the cart work. Checkout opens the real shop, where preview carts don't exist. `npm run snapshot`
refreshes the saved catalog (`dev/catalog.json`) from the public shop.

Against the live Fourthwall API:

```bash
cp .env.example .env.local   # fill in the values below
npm run dev
```

## Settings needed to deploy

| Variable | What it is |
| --- | --- |
| `FOURTHWALL_STOREFRONT_TOKEN` | The Essentially W shop's own token (Fourthwall: Settings > For Developers) |
| `W_SHOP_SESSION_SECRET` | Any random string of 32+ characters; signs the cart cookie |
| `NEXT_PUBLIC_SITE_URL` | This store's public address |
| `FOURTHWALL_WEBHOOK_SECRET` | Signing secret for the webhook at `/api/w-shop/v1/webhooks/fourthwall/` |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID`, `W_SHOP_GA4_API_SECRET` | Google Analytics, and paid orders sent to it |
| `NEXT_PUBLIC_CLARITY_ID` | Microsoft Clarity; off until set |

## Where to change things

- Featured collection (header, top bar): `lib/w-shop/featured.ts`
- Hero: `pages/index.tsx`, photo `public/w-shop/hero-crewneck.webp`
- Newsletter card (copy, fan count, teams): `components/w-shop/Newsletter.tsx`
- "The starting lineup": create a `staff-picks` collection in Fourthwall
- Categories: Fourthwall collections named `apparel`, `headwear`, `accessories`, `drinkware`; until they exist, products
  are grouped by words in their names (`lib/w-shop/categories.ts`)
- Colors and type: the variables at the top of `components/w-shop/shop.module.css`
- Legal text: `lib/w-shop/policies.ts`, a copy of the shop's Fourthwall pages

Analytics events are prefixed `WShop`. The shared ES trackers load in local development too, as in the golf store.

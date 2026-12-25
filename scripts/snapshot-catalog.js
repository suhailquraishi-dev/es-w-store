/* Dev only. Saves the public Essentially W shop's catalog to dev/catalog.json, in the Storefront API's shape, so the
   store can run locally without a token (npm run dev:preview). Reads public product pages only.

   Not in the snapshot, because the public pages don't carry it: per-variant photos, real creation dates and stock
   counts. The live API supplies all three.   Usage: npm run snapshot */
const fs = require("fs");
const path = require("path");

const SHOP = "https://essentially-w-shop.fourthwall.com";
const OUT = path.join(__dirname, "..", "dev", "catalog.json");
const PARALLEL = 6;

const decode = (s) => s.replace(/&amp;/g, "&").replace(/&#39;|&#x27;/g, "'").replace(/&quot;/g, '"').trim();
const attr = (tag, name) => decode((tag.match(new RegExp(`${name}="([^"]*)"`)) || [])[1] || "");
const money = (s) => ({ value: Number(s), currency: "USD" });

async function page(p) {
  const res = await fetch(SHOP + p, { signal: AbortSignal.timeout(20000) });
  if (!res.ok) throw new Error(`${res.status} on ${p}`);
  return res.text();
}

const slugsIn = (html) => [...new Set([...html.matchAll(/href="\/products\/([a-z0-9-]+)"/g)].map((m) => m[1]))];

async function product(slug) {
  const html = await page(`/products/${slug}`);
  const ld = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  const offers = [].concat(ld.offers);
  const options = { COLOR: new Map(), SIZE: new Map() };
  for (const [tag] of html.matchAll(/<input[^>]*data-product-option-type="[^"]*"[^>]*>/g)) {
    const type = attr(tag, "data-product-option-type");
    if (options[type]) options[type].set(attr(tag, "value"), null);
  }
  for (const name of options.COLOR.keys()) {
    const at = html.indexOf(`for="variant-${name}_COLOR`);
    const hex = at > 0 ? html.slice(at, at + 700).match(/#[0-9a-f]{6}\b/i) : null;
    options.COLOR.set(name, hex ? hex[0] : null);
  }
  const was = (html.match(/data-product="compare-at-price"[^>]*>\s*\$([\d.,]+)/) || [])[1];
  const images = [].concat(ld.image || []).map((url, i) => ({ id: `${slug}-${i}`, url, width: 1920, height: 2560 }));
  const variants = offers.map((o) => {
    const parts = decode(o.name).split(", ");
    const color = parts.find((p) => options.COLOR.has(p));
    const size = parts.find((p) => p !== color && options.SIZE.has(p));
    const price = Number(o.price);
    const inStock = /InStock$/.test(o.availability);
    return {
      id: new URL(o.url).searchParams.get("variant") || `${slug}-default`,
      name: `${ld.name} - ${decode(o.name)}`,
      sku: o.sku,
      unitPrice: money(price),
      compareAtPrice: was && Number(was) > price ? money(was) : null,
      attributes: { description: decode(o.name), color: color ? { name: color, swatch: options.COLOR.get(color) } : null, size: size ? { name: size } : null },
      stock: inStock ? { type: "UNLIMITED" } : { type: "LIMITED", inStock: 0 },
      images: [],
    };
  });
  return {
    type: "PRODUCT",
    id: slug,
    slug,
    name: decode(ld.name),
    description: `<p>${ld.description || ""}</p>`,
    state: { type: variants.some((v) => v.stock.type === "UNLIMITED") ? "AVAILABLE" : "SOLD_OUT" },
    access: { type: "PUBLIC" },
    images,
    variants,
    additionalInformation: [],
    createdAt: "2026-01-01T00:00:00Z",
  };
}

(async () => {
  const all = slugsIn(await page("/collections/all"));
  const home = await page("/");
  const names = [...new Set([...home.matchAll(/href="\/collections\/([a-z0-9-]+)"/g)].map((m) => m[1]))].filter((s) => s !== "all");
  const collections = [];
  for (const slug of names) {
    const html = await page(`/collections/${slug}`);
    const title = decode((html.match(/<title>([^<|]*)/) || [])[1] || slug);
    collections.push({ id: slug, slug, name: title, description: "", products: slugsIn(html) });
  }
  const products = new Array(all.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: PARALLEL }, async () => {
      while (next < all.length) {
        const i = next++;
        products[i] = await product(all[i]);
      }
    }),
  );
  fs.writeFileSync(OUT, JSON.stringify({ takenAt: new Date().toISOString(), products, collections }, null, 1));
  console.log(`Saved ${products.length} products and ${collections.length} collection(s) to dev/catalog.json`);
})().catch((err) => {
  console.error(err.message);
  process.exit(1);
});

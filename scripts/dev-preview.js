/* Dev only. Runs the store on this machine without a Fourthwall token: a small local stand-in for the Storefront API
   serves dev/catalog.json (real products saved by `npm run snapshot`) and keeps carts in memory, then `next dev`
   starts against it. Checkout still opens the real shop's domain, where these local carts don't exist.
   lib/w-shop/config.ts accepts this address only outside production.   Usage: npm run dev:preview [-- -p 3001] */
const http = require("http");
const { randomUUID } = require("crypto");
const { spawn } = require("child_process");
const { products, collections } = require("../dev/catalog.json");

const carts = new Map();
const bySlug = new Map(products.map((p) => [p.slug, p]));
const variants = new Map(products.flatMap((p) => p.variants.map((v) => [v.id, { ...v, images: v.images.length ? v.images : p.images.slice(0, 1), product: { id: p.id, name: p.name, slug: p.slug } }])));

function paged(list, query) {
  const page = Number(query.get("page") || 0);
  const size = Number(query.get("size") || 50);
  const results = list.slice(page * size, (page + 1) * size);
  return { results, paging: { pageNumber: page, pageSize: size, elementsSize: results.length, elementsTotal: list.length, totalPages: Math.ceil(list.length / size), hasNextPage: (page + 1) * size < list.length } };
}

const view = (id) => ({ id, items: [...carts.get(id)].map(([variantId, quantity]) => ({ quantity, variant: variants.get(variantId) })) });

function route(method, parts, query, body) {
  const [root, id, action] = parts;
  if (method === "GET" && root === "collections" && !id) return paged(collections.map(({ products: _p, ...c }) => c), query);
  if (method === "GET" && root === "collections" && action === "products") {
    if (id === "all") return paged(products, query);
    const c = collections.find((x) => x.slug === id);
    return c && paged(c.products.map((s) => bySlug.get(s)).filter(Boolean), query);
  }
  if (method === "GET" && root === "products") return bySlug.get(id);
  if (root !== "carts") return null;
  const items = (body.items || []).filter((i) => variants.has(i.variantId));
  if (method === "POST" && !id) {
    const cartId = randomUUID();
    carts.set(cartId, new Map(items.map((i) => [i.variantId, i.quantity])));
    return view(cartId);
  }
  const cart = carts.get(id);
  if (!cart) return null;
  for (const { variantId, quantity } of items) {
    if (action === "add") cart.set(variantId, (cart.get(variantId) || 0) + quantity);
    if (action === "change") cart.set(variantId, quantity);
    if (action === "remove" || cart.get(variantId) <= 0) cart.delete(variantId);
  }
  return view(id);
}

const server = http.createServer((req, res) => {
  let raw = "";
  req.on("data", (d) => (raw += d));
  req.on("end", () => {
    const url = new URL(req.url, "http://127.0.0.1");
    const out = route(req.method, url.pathname.split("/").filter(Boolean).slice(1), url.searchParams, raw ? JSON.parse(raw) : {});
    res.writeHead(out ? 200 : 404, { "Content-Type": "application/json" });
    res.end(JSON.stringify(out || { code: "NOT_FOUND" }));
  });
});

server.listen(0, "127.0.0.1", () => {
  const next = spawn(process.execPath, [require.resolve("next/dist/bin/next"), "dev", ...process.argv.slice(2)], {
    stdio: "inherit",
    env: {
      ...process.env,
      FOURTHWALL_STOREFRONT_BASE_URL: `http://127.0.0.1:${server.address().port}/v1`,
      FOURTHWALL_STOREFRONT_TOKEN: "local-preview",
      W_SHOP_SESSION_SECRET: "local-preview-only-not-a-real-secret-0000",
    },
  });
  next.on("exit", (code) => process.exit(code ?? 0));
  for (const sig of ["SIGINT", "SIGTERM"]) process.on(sig, () => next.kill(sig));
});

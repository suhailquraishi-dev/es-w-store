/* Store categories. Client-safe.

   Categories are Fourthwall collections when the shop has one with the same slug (create
   "apparel", "headwear", "accessories", "drinkware" in the Fourthwall dashboard and they
   take over automatically). Until then, products are grouped by whole words in their names.
   A product that matches nothing still appears under Shop All. */

export type CategorySlug = "apparel" | "headwear" | "accessories" | "drinkware";

export type Category = {
  slug: CategorySlug;
  label: string;
  /** Category tile image (public/w-shop), from the product cut-outs in the ES design file. */
  image: { src: string; width: number; height: number };
  /** Name keywords for the fallback grouping. */
  keywords: string[];
  description: string;
};

export const CATEGORIES: Category[] = [
  {
    slug: "apparel",
    label: "Apparel",
    image: { src: "/w-shop/cat-apparel.webp", width: 720, height: 900 },
    keywords: ["tee", "t-shirt", "shirt", "polo", "hoodie", "sweatshirt", "crewneck", "joggers", "shorts", "jacket", "sweater", "quarter-zip", "pullover"],
    description: "Tees, hoodies and crewnecks for courtside and the couch.",
  },
  {
    slug: "headwear",
    label: "Headwear",
    image: { src: "/w-shop/cat-headwear.webp", width: 720, height: 900 },
    keywords: ["cap", "hat", "beanie", "snapback", "visor"],
    description: "Caps, snapbacks and beanies.",
  },
  {
    slug: "accessories",
    label: "Accessories",
    image: { src: "/w-shop/cat-accessories.webp", width: 720, height: 900 },
    keywords: ["towel", "tote", "bag", "bandana", "coaster", "marker", "keychain", "pin", "sticker", "sock", "socks"],
    description: "Totes, socks and the little things for game day.",
  },
  {
    slug: "drinkware",
    label: "Drinkware",
    image: { src: "/w-shop/cat-drinkware.webp", width: 720, height: 900 },
    keywords: ["mug", "glass", "tumbler", "cup", "bottle"],
    description: "Mugs and glasses for tip-off, whatever the time zone.",
  },
];

/** Matching order matters: a name with both a drinkware and an apparel word lands in the first match. */
const MATCH_ORDER: CategorySlug[] = ["drinkware", "headwear", "apparel", "accessories"];

export function getCategory(slug: string): Category | undefined {
  return CATEGORIES.find((c) => c.slug === slug);
}

const words = (s: string) => s.toLowerCase().replace(/[’']/g, "").split(/[^a-z0-9-]+/).filter(Boolean);

/** The category a product name falls into, or null. */
export function categorize(name: string): CategorySlug | null {
  const w = new Set(words(name));
  for (const slug of MATCH_ORDER) {
    const cat = getCategory(slug)!;
    if (cat.keywords.some((k) => w.has(k) || w.has(`${k}s`))) return slug;
  }
  return null;
}

/** Product types for the listing filter chips. A name's type is the one whose keyword comes
    LAST in the name, because the noun ends the name. */
export const PRODUCT_TYPES: { slug: string; label: string; keywords: string[] }[] = [
  { slug: "tees", label: "Tees", keywords: ["tee", "t-shirt", "tshirt"] },
  { slug: "polos", label: "Polos", keywords: ["polo"] },
  { slug: "hoodies", label: "Hoodies", keywords: ["hoodie", "hoody"] },
  { slug: "sweatshirts", label: "Sweatshirts", keywords: ["sweatshirt", "crewneck", "pullover", "quarter-zip", "sweater"] },
  { slug: "jackets", label: "Jackets", keywords: ["jacket", "windbreaker", "vest"] },
  { slug: "bottoms", label: "Bottoms", keywords: ["jogger", "joggers", "shorts", "pants", "sweatpants"] },
  { slug: "socks", label: "Socks", keywords: ["sock", "socks"] },
  { slug: "caps", label: "Caps", keywords: ["cap", "snapback", "trucker"] },
  { slug: "hats", label: "Hats & visors", keywords: ["hat", "bucket", "visor"] },
  { slug: "beanies", label: "Beanies", keywords: ["beanie"] },
  { slug: "mugs", label: "Mugs", keywords: ["mug"] },
  { slug: "glasses", label: "Glasses & tumblers", keywords: ["glass", "tumbler", "cup"] },
  { slug: "bottles", label: "Bottles", keywords: ["bottle"] },
  { slug: "coasters", label: "Coasters", keywords: ["coaster"] },
  { slug: "bags", label: "Bags", keywords: ["tote", "bag", "pouch"] },
  { slug: "towels", label: "Towels", keywords: ["towel"] },
];

export function productType(name: string): string | null {
  const w = words(name);
  let best: { slug: string; at: number } | null = null;
  for (const t of PRODUCT_TYPES) {
    for (let i = w.length - 1; i >= 0; i--) {
      if (t.keywords.includes(w[i]) || t.keywords.includes(w[i].replace(/s$/, ""))) {
        if (!best || i > best.at) best = { slug: t.slug, at: i };
        break;
      }
    }
  }
  return best?.slug ?? null;
}

/** Search synonyms (PRD §7: hat/cap). Each group matches any of its words. */
export const SEARCH_SYNONYMS: string[][] = [
  ["hat", "cap", "snapback", "beanie", "headwear", "visor"],
  ["tee", "t-shirt", "shirt", "tshirt"],
  ["mug", "cup", "glass", "drinkware", "tumbler"],
  ["hoodie", "sweatshirt", "pullover", "crewneck"],
  ["bag", "tote"],
];

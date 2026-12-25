/* Essentially W merch store: the normalized shapes the pages and our /api/w-shop/v1
   routes share. These are ours, not Fourthwall's: lib/w-shop/fourthwall.ts holds the
   provider's raw types, and lib/w-shop/catalog.ts and cart.ts map one to the other.

   Money is always integer minor units plus an ISO currency (JPY has no minor unit),
   never a float, so totals add up exactly. */

export type Money = { amountMinor: number; currency: string };

export type ShopImage = { url: string; width: number; height: number; alt: string };

export type StockState = "in_stock" | "low_stock" | "sold_out";

export type ShopVariant = {
  id: string;
  name: string;
  /** Provider description, e.g. "Black, L". */
  label: string;
  size: string | null;
  color: { name: string; swatch: string | null } | null;
  price: Money;
  /** Only set when the provider supplies a higher compare-at price. */
  compareAt: Money | null;
  stock: StockState;
  /** Units left, only when the provider limits stock. */
  inStock: number | null;
  images: ShopImage[];
};

export type ShopInfoSection = { kind: "details" | "size_fit" | "returns"; title: string; html: string };

export type ShopProduct = {
  id: string;
  slug: string;
  name: string;
  /** Sanitized HTML (lib/w-shop/sanitize.ts). */
  descriptionHtml: string;
  images: ShopImage[];
  variants: ShopVariant[];
  available: boolean;
  /** Lowest variant price, for cards and listings. */
  priceFrom: Money | null;
  /** True when variants differ in price, so cards say "From". */
  priceVaries: boolean;
  sizes: string[];
  colors: { name: string; swatch: string | null }[];
  info: ShopInfoSection[];
  /** Provider creation time (ISO), for "Just launched" and newest-first sorting. */
  createdAt: string;
};

/** A product as a card needs it: no variants or long HTML in listing payloads. */
export type ShopProductSummary = Pick<ShopProduct, "id" | "slug" | "name" | "available" | "priceFrom" | "priceVaries" | "createdAt"> & {
  image: ShopImage | null;
  /** Up to the first five gallery photos (the first is `image`), for the card's hover and arrows. */
  images: ShopImage[];
  /** The provider's higher compare-at price for the cheapest variant, only when real. */
  compareAt: Money | null;
  colorCount: number;
  /** Created in the last 30 days: the card's "Just launched" badge. */
  isNew: boolean;
  /** Up to the first six colors, for the card's color dots. */
  swatches: { name: string; swatch: string | null }[];
  /** Product type from the name (lib/w-shop/categories.ts PRODUCT_TYPES), for listing filters. */
  type: string | null;
};

export type ShopCollection = { id: string; slug: string; name: string; description: string };

export type CartLine = {
  variantId: string;
  productSlug: string;
  productName: string;
  variantLabel: string;
  image: ShopImage | null;
  quantity: number;
  unitPrice: Money;
  lineTotal: Money;
  stock: StockState;
  inStock: number | null;
};

export type ShopCart = {
  lines: CartLine[];
  itemCount: number;
  subtotal: Money;
  currency: string;
  /** Problems the shopper should see, e.g. a quantity reduced to what's in stock. */
  warnings: string[];
};

export type ApiError = { error: { code: string; message: string; requestId: string } };
export type ApiData<T> = { data: T; meta?: Record<string, unknown> };

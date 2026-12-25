/* POST /api/w-shop/v1/checkout  { expectedSubtotalMinor? }

   Re-reads the cart from the provider, refuses an empty or sold-out cart, and when the
   subtotal moved since the shopper last saw it returns 409 with the fresh cart so they can
   confirm (PRD §9). Otherwise returns the hosted Fourthwall checkout URL, built here from the
   configured shop domain and the session's cart ID — never from anything the client sends. */

import type { NextApiRequest, NextApiResponse } from "next";
import { allow, fail, handleError, ok, sameOrigin } from "../../../../lib/w-shop/api";
import { loadCart, toShopCart } from "../../../../lib/w-shop/cart";
import { getShopConfig } from "../../../../lib/w-shop/config";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (!allow(req, res, ["POST"]) || !sameOrigin(req, res)) return;
  try {
    const current = await loadCart(req, res);
    if (!current || current.cart.items.length === 0) return void fail(res, 409, "CART_EMPTY", "Your cart is empty.");

    const cart = toShopCart(current.cart, current.session.currency);
    const soldOut = cart.lines.filter((l) => l.stock === "sold_out" || (l.inStock !== null && l.quantity > l.inStock));
    if (soldOut.length) {
      res.setHeader("Cache-Control", "private, no-store");
      return void res.status(409).json({
        error: { code: "STOCK_CHANGED", message: `Please update your cart: ${soldOut.map((l) => l.productName).join(", ")} no longer has enough stock.`, requestId: "" },
        data: cart,
      });
    }

    const expected = (req.body ?? {}).expectedSubtotalMinor;
    if (typeof expected === "number" && expected !== cart.subtotal.amountMinor) {
      res.setHeader("Cache-Control", "private, no-store");
      return void res.status(409).json({
        error: { code: "PRICE_CHANGED", message: "Prices in your cart have changed. Please review your cart before checking out.", requestId: "" },
        data: cart,
      });
    }

    const { shopDomain } = getShopConfig();
    const url = new URL(`https://${shopDomain}/checkout/`);
    url.searchParams.set("cartCurrency", current.session.currency);
    url.searchParams.set("cartId", current.session.cartId);
    ok(res, { checkoutUrl: url.toString(), cart });
  } catch (err) {
    handleError(res, err, "POST checkout");
  }
}

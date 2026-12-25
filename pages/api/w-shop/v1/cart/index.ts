/* GET /api/w-shop/v1/cart — the session's cart, re-read from the provider. */

import type { NextApiRequest, NextApiResponse } from "next";
import { allow, handleError, ok } from "../../../../../lib/w-shop/api";
import { emptyCart, loadCart, toShopCart } from "../../../../../lib/w-shop/cart";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (!allow(req, res, ["GET"])) return;
  try {
    const current = await loadCart(req, res);
    ok(res, current ? toShopCart(current.cart, current.session.currency) : emptyCart());
  } catch (err) {
    handleError(res, err, "GET cart");
  }
}

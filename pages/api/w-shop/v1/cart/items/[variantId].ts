/* PATCH  /api/w-shop/v1/cart/items/:variantId  { quantity }  — set a line's quantity (0 removes)
   DELETE /api/w-shop/v1/cart/items/:variantId                — remove a line */

import type { NextApiRequest, NextApiResponse } from "next";
import { allow, fail, handleError, ok, parseQuantity, parseVariantId, sameOrigin } from "../../../../../../lib/w-shop/api";
import { MAX_LINE_QUANTITY, setItemQuantity } from "../../../../../../lib/w-shop/cart";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (!allow(req, res, ["PATCH", "DELETE"]) || !sameOrigin(req, res)) return;
  const variantId = parseVariantId(req.query.variantId);
  if (!variantId) return void fail(res, 400, "INVALID_INPUT", "Unknown item.");

  let quantity = 0;
  if (req.method === "PATCH") {
    const q = parseQuantity((req.body ?? {}).quantity, { min: 0, max: MAX_LINE_QUANTITY });
    if (q === null) return void fail(res, 400, "INVALID_INPUT", `Please choose a quantity from 0 to ${MAX_LINE_QUANTITY}.`);
    quantity = q;
  }
  try {
    ok(res, await setItemQuantity(req, res, variantId, quantity));
  } catch (err) {
    handleError(res, err, `${req.method} cart/items`);
  }
}

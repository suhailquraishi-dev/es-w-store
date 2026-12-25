/* POST /api/w-shop/v1/cart/items  { variantId, quantity } — add to the session's cart.
   Only a variant ID and a quantity are accepted: prices always come from the provider. */

import type { NextApiRequest, NextApiResponse } from "next";
import { allow, fail, handleError, ok, parseQuantity, parseVariantId, sameOrigin } from "../../../../../../lib/w-shop/api";
import { addItem, MAX_LINE_QUANTITY } from "../../../../../../lib/w-shop/cart";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (!allow(req, res, ["POST"]) || !sameOrigin(req, res)) return;
  const body = (req.body ?? {}) as { variantId?: unknown; quantity?: unknown };
  const variantId = parseVariantId(body.variantId);
  const quantity = parseQuantity(body.quantity, { min: 1, max: MAX_LINE_QUANTITY });
  if (!variantId || !quantity) return void fail(res, 400, "INVALID_INPUT", "Please choose an option and a quantity.");
  try {
    ok(res, await addItem(req, res, variantId, quantity));
  } catch (err) {
    handleError(res, err, "POST cart/items");
  }
}

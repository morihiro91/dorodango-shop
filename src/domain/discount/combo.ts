import type { Cart } from "../cart";
import type { Money } from "../money";
import * as M from "../money";
import type { ComboDeal, ComboRecommendation } from "./types";

const cartHasProduct = (cart: Cart, productId: number): boolean =>
  cart.items.some((item) => item.product.id === productId);

const matchesDeal = (cart: Cart, deal: ComboDeal): boolean =>
  deal.products.every((p) => cartHasProduct(cart, p.productId));

export const calcComboDiscount = (cart: Cart, deals: ComboDeal[]): Money => {
  if (cart.items.length === 0) return M.ZERO;
  return deals
    .filter((deal) => matchesDeal(cart, deal))
    .reduce((sum, deal) => M.add(sum, deal.discountAmount), M.ZERO);
};

export const findComboRecommendation = (
  cart: Cart,
  deals: ComboDeal[]
): ComboRecommendation | null => {
  if (cart.items.length === 0) return null;

  for (const deal of deals) {
    const present = deal.products.filter((p) => cartHasProduct(cart, p.productId));
    const missing = deal.products.filter((p) => !cartHasProduct(cart, p.productId));

    if (present.length === deal.products.length - 1 && missing.length === 1) {
      return {
        recommendProductId: missing[0].productId,
        currentProductName: present[0].name,
      };
    }
  }

  return null;
};

export const comboDiscountLabel = (cart: Cart, deals: ComboDeal[]): string | null => {
  const matched = deals.find((deal) => matchesDeal(cart, deal));
  return matched ? `セット割引（${matched.label}）` : null;
};

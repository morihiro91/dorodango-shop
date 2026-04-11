import type { CartItem } from "../cart";
import type { ComboDeal, ComboRecommendation } from "./types";

const cartHasProduct = (cartItems: CartItem[], productId: number): boolean =>
  cartItems.some((item) => item.product.id === productId);

const matchesDeal = (cartItems: CartItem[], deal: ComboDeal): boolean =>
  deal.products.every((p) => cartHasProduct(cartItems, p.productId));

export const getComboDiscount = (cartItems: CartItem[], deals: ComboDeal[]): number => {
  if (cartItems.length === 0) return 0;
  return deals
    .filter((deal) => matchesDeal(cartItems, deal))
    .reduce((sum, deal) => sum + deal.discountAmount, 0);
};

export const getComboRecommendation = (
  cartItems: CartItem[],
  deals: ComboDeal[]
): ComboRecommendation | null => {
  if (cartItems.length === 0) return null;

  for (const deal of deals) {
    const present = deal.products.filter((p) => cartHasProduct(cartItems, p.productId));
    const missing = deal.products.filter((p) => !cartHasProduct(cartItems, p.productId));

    if (present.length === deal.products.length - 1 && missing.length === 1) {
      return {
        recommendProductId: missing[0].productId,
        currentProductName: present[0].name,
      };
    }
  }

  return null;
};

export const getComboDiscountLabel = (cartItems: CartItem[], deals: ComboDeal[]): string | null => {
  const matched = deals.find((deal) => matchesDeal(cartItems, deal));
  return matched ? `セット割引（${matched.label}）` : null;
};

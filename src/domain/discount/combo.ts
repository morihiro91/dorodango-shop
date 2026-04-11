import type { CartItem } from "../cart";
import type { ComboDeal, ComboRecommendation } from "./types";

const cartHasProduct = (items: CartItem[], productId: number): boolean =>
  items.some((item) => item.product.id === productId);

const matchesDeal = (items: CartItem[], deal: ComboDeal): boolean =>
  deal.products.every((p) => cartHasProduct(items, p.productId));

export const calcComboDiscount = (items: CartItem[], deals: ComboDeal[]): number => {
  if (items.length === 0) return 0;
  return deals
    .filter((deal) => matchesDeal(items, deal))
    .reduce((sum, deal) => sum + deal.discountAmount, 0);
};

export const findComboRecommendation = (
  items: CartItem[],
  deals: ComboDeal[]
): ComboRecommendation | null => {
  if (items.length === 0) return null;

  for (const deal of deals) {
    const present = deal.products.filter((p) => cartHasProduct(items, p.productId));
    const missing = deal.products.filter((p) => !cartHasProduct(items, p.productId));

    if (present.length === deal.products.length - 1 && missing.length === 1) {
      return {
        recommendProductId: missing[0].productId,
        currentProductName: present[0].name,
      };
    }
  }

  return null;
};

export const comboDiscountLabel = (items: CartItem[], deals: ComboDeal[]): string | null => {
  const matched = deals.find((deal) => matchesDeal(items, deal));
  return matched ? `セット割引（${matched.label}）` : null;
};

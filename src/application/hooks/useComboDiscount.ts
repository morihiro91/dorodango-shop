import { useCart } from "../../context/CartContext";
import comboDeals from "../../data/comboDeals";
import products from "../../data/products";
import {
  calcComboDiscount,
  comboDiscountLabel,
  findComboRecommendation,
} from "../../domain/discount";
import type { Product } from "../../domain/types";

export const useComboDiscount = () => {
  const { cartItems } = useCart();

  const discount = calcComboDiscount(cartItems, comboDeals);
  const label = comboDiscountLabel(cartItems, comboDeals);

  const recommendation = findComboRecommendation(cartItems, comboDeals);
  const recommendProduct: Product | undefined = recommendation
    ? products.find((p) => p.id === recommendation.recommendProductId)
    : undefined;

  return {
    comboDiscount: discount,
    comboLabel: label,
    recommendation,
    recommendProduct,
  };
};

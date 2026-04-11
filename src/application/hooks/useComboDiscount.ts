import { useCart } from "../../context/CartContext";
import { productRepository, comboDealRepository } from "../../adapters/repositories";
import { findComboRecommendation } from "../../domain/discount";
import type { Product } from "../../domain/types";
import type { ComboRecommendation } from "../../domain/discount";

export const useComboDiscount = () => {
  const { cart } = useCart();
  const deals = comboDealRepository.findAll();

  const recommendation: ComboRecommendation | null = findComboRecommendation(cart, deals);
  const recommendProduct: Product | undefined = recommendation
    ? productRepository.findById(recommendation.recommendProductId)
    : undefined;

  return { recommendation, recommendProduct };
};

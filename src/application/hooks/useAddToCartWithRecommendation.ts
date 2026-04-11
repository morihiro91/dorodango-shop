import { useCart } from "../../context/CartContext";
import { productRepository, comboDealRepository } from "../../adapters/repositories";
import * as CartDomain from "../../domain/cart";
import { findComboRecommendation } from "../../domain/discount";
import type { Product } from "../../domain/types";

export type AddToCartResult = {
  product: Product;
  recommendedProductName?: string;
};

export const useAddToCartWithRecommendation = () => {
  const { cart, addToCart } = useCart();
  const deals = comboDealRepository.findAll();

  const addWithRecommendation = (product: Product): AddToCartResult => {
    addToCart(product);

    const updatedCart = CartDomain.addItem(cart, product);
    const recommendation = findComboRecommendation(updatedCart, deals);

    let recommendedProductName: string | undefined;
    if (recommendation && recommendation.recommendProductId !== product.id) {
      recommendedProductName = productRepository.findById(recommendation.recommendProductId)?.name;
    }

    return { product, recommendedProductName };
  };

  return { addWithRecommendation };
};

import { useCart } from "../../context/CartContext";
import comboDeals from "../../data/comboDeals";
import products from "../../data/products";
import * as Cart from "../../domain/cart";
import { findComboRecommendation } from "../../domain/discount";
import type { Product } from "../../domain/types";

export const useAddToCartWithRecommendation = () => {
  const { addToCart, cartItems } = useCart();

  const addWithRecommendation = (product: Product) => {
    addToCart(product);

    const updatedCart = Cart.addItem(cartItems, product);
    const recommendation = findComboRecommendation(updatedCart, comboDeals);

    let comboMessage = "";
    if (recommendation && recommendation.recommendProductId !== product.id) {
      const recName = products.find((p) => p.id === recommendation.recommendProductId)?.name;
      if (recName) {
        comboMessage = `\n\n💡 ${recName}も一緒に購入するとセット割引で500円引き！`;
      }
    }

    alert(product.name + " をカートに追加しました！" + comboMessage);
  };

  return { addWithRecommendation };
};

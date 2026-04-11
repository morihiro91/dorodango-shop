import React, { createContext, useState, useContext } from "react";
import type { Product } from "../domain/types";
import type { CartItem } from "../domain/cart";
import * as Cart from "../domain/cart";

export type { CartItem } from "../domain/cart";

type CartContextType = {
  cartItems: CartItem[];
  addToCart: (product: Product) => void;
  removeFromCart: (productId: number) => void;
  updateQuantity: (productId: number, quantity: number) => void;
  clearCart: () => void;
  getTotalPrice: () => number;
  getTotalCount: () => number;
};

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  const value: CartContextType = {
    cartItems,
    addToCart: (product) => setCartItems((prev) => Cart.addItem(prev, product)),
    removeFromCart: (id) => setCartItems((prev) => Cart.removeItem(prev, id)),
    updateQuantity: (id, qty) => setCartItems((prev) => Cart.updateItemQuantity(prev, id, qty)),
    clearCart: () => setCartItems([]),
    getTotalPrice: () => Cart.subtotal(cartItems),
    getTotalCount: () => Cart.totalCount(cartItems),
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const useCart = (): CartContextType => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error("useCartはCartProviderの中で使ってください");
  }
  return context;
};

import React, { createContext, useState, useContext } from "react";
import type { Product } from "../domain/types";
import type { Cart } from "../domain/cart";
import type { Money } from "../domain/money";
import * as CartDomain from "../domain/cart";

export type { Cart } from "../domain/cart";
export type { CartItem } from "../domain/cart";

type CartContextType = {
  cart: Cart;
  totalPrice: Money;
  totalCount: number;
  addToCart: (product: Product) => void;
  removeFromCart: (productId: number) => void;
  updateQuantity: (productId: number, quantity: number) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cart, setCart] = useState<Cart>(CartDomain.empty);

  const value: CartContextType = {
    cart,
    totalPrice: CartDomain.subtotal(cart),
    totalCount: CartDomain.totalCount(cart),
    addToCart: (product) => setCart((prev) => CartDomain.addItem(prev, product)),
    removeFromCart: (id) => setCart((prev) => CartDomain.removeItem(prev, id)),
    updateQuantity: (id, qty) => setCart((prev) => CartDomain.updateQuantity(prev, id, qty)),
    clearCart: () => setCart(CartDomain.empty),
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

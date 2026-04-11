// ファーストクラスコレクション: カート

import type { Product } from "./types";
import type { Money } from "./money";
import type { Quantity } from "./quantity";
import * as M from "./money";
import { quantity } from "./quantity";

export type CartItem = {
  readonly product: Product;
  readonly quantity: Quantity;
};

export type Cart = {
  readonly items: readonly CartItem[];
};

export const empty: Cart = { items: [] };

export const addItem = (cart: Cart, product: Product): Cart => {
  const existing = cart.items.find((item) => item.product.id === product.id);
  if (existing) {
    return {
      items: cart.items.map((item) =>
        item.product.id === product.id
          ? { ...item, quantity: quantity(item.quantity.value + 1) }
          : item
      ),
    };
  }
  return { items: [...cart.items, { product, quantity: quantity(1) }] };
};

export const removeItem = (cart: Cart, productId: number): Cart => ({
  items: cart.items.filter((item) => item.product.id !== productId),
});

export const updateQuantity = (cart: Cart, productId: number, qty: number): Cart => {
  if (qty <= 0) return removeItem(cart, productId);
  return {
    items: cart.items.map((item) =>
      item.product.id === productId
        ? { ...item, quantity: quantity(qty) }
        : item
    ),
  };
};

export const subtotal = (cart: Cart): Money =>
  cart.items.reduce(
    (sum, item) => M.add(sum, M.multiply(item.product.price, item.quantity.value)),
    M.ZERO
  );

export const totalCount = (cart: Cart): number =>
  cart.items.reduce((sum, item) => sum + item.quantity.value, 0);

export const hasProduct = (cart: Cart, productId: number): boolean =>
  cart.items.some((item) => item.product.id === productId);

export const isEmpty = (cart: Cart): boolean => cart.items.length === 0;

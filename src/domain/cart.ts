import type { Product } from "./types";

export type CartItem = {
  product: Product;
  quantity: number;
};

// --- Cart operations（純粋関数、新しい配列を返す） ---

export const addItem = (items: CartItem[], product: Product): CartItem[] => {
  const existing = items.find((item) => item.product.id === product.id);
  if (existing) {
    return items.map((item) =>
      item.product.id === product.id
        ? { ...item, quantity: item.quantity + 1 }
        : item
    );
  }
  return [...items, { product, quantity: 1 }];
};

export const removeItem = (items: CartItem[], productId: number): CartItem[] =>
  items.filter((item) => item.product.id !== productId);

export const updateItemQuantity = (
  items: CartItem[],
  productId: number,
  quantity: number
): CartItem[] => {
  if (quantity <= 0) return removeItem(items, productId);
  return items.map((item) =>
    item.product.id === productId ? { ...item, quantity } : item
  );
};

export const subtotal = (items: CartItem[]): number =>
  items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

export const totalCount = (items: CartItem[]): number =>
  items.reduce((sum, item) => sum + item.quantity, 0);

export const hasProduct = (items: CartItem[], productId: number): boolean =>
  items.some((item) => item.product.id === productId);

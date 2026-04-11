import type { CartItem } from "./cart";

export type OrderItem = {
  name: string;
  price: number;
  quantity: number;
  image: string;
};

export type OrderData = {
  orderNumber: string;
  orderDate: string;
  items: OrderItem[];
  totalPrice: number;
  paymentMethodId: string;
  paymentMethodName: string;
};

export const generateOrderNumber = (): string => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const rand = Math.floor(Math.random() * 900000) + 100000;
  return `ORD-${y}${m}${d}-${rand}`;
};

export const formatOrderDate = (date: Date = new Date()): string => {
  const pad = (n: number) => String(n).padStart(2, "0");
  const y = date.getFullYear();
  const mo = pad(date.getMonth() + 1);
  const d = pad(date.getDate());
  const h = pad(date.getHours());
  const mi = pad(date.getMinutes());
  const s = pad(date.getSeconds());
  return `${y}/${mo}/${d} ${h}:${mi}:${s}`;
};

export const createOrder = (
  cartItems: CartItem[],
  subtotal: number,
  paymentMethodId: string,
  paymentMethodName: string
): OrderData => ({
  orderNumber: generateOrderNumber(),
  orderDate: formatOrderDate(),
  items: cartItems.map((item) => ({
    name: item.product.name,
    price: item.product.price,
    quantity: item.quantity,
    image: item.product.image,
  })),
  totalPrice: subtotal,
  paymentMethodId,
  paymentMethodName,
});

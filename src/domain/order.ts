import type { Cart } from "./cart";
import type { Money } from "./money";

export type OrderItem = {
  name: string;
  price: Money;
  quantity: number;
  image: string;
};

export type OrderData = {
  orderNumber: string;
  orderDate: string;
  items: OrderItem[];
  totalPrice: Money;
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
  cart: Cart,
  subtotal: Money,
  paymentMethodId: string,
  paymentMethodName: string
): OrderData => ({
  orderNumber: generateOrderNumber(),
  orderDate: formatOrderDate(),
  items: cart.items.map((item) => ({
    name: item.product.name,
    price: item.product.price,
    quantity: item.quantity.value,
    image: item.product.image,
  })),
  totalPrice: subtotal,
  paymentMethodId,
  paymentMethodName,
});

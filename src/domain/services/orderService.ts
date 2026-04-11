import type { CartItem, OrderData } from "../models";
import { findPaymentMethod } from "../../data/paymentMethods";

export const generateOrderNumber = (): string => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  const randomNum = Math.floor(Math.random() * 900000) + 100000;
  return `ORD-${year}${month}${day}-${randomNum}`;
};

export const formatOrderDate = (date: Date = new Date()): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  const seconds = String(date.getSeconds()).padStart(2, "0");
  return `${year}/${month}/${day} ${hours}:${minutes}:${seconds}`;
};

export const createOrderData = (
  cartItems: CartItem[],
  subtotal: number,
  paymentMethodId: string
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
  paymentMethodName: findPaymentMethod(paymentMethodId)?.name ?? "不明",
});

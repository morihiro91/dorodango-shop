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

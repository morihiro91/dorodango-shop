import type { Money } from "./money";

export type Product = {
  id: number;
  name: string;
  price: Money;
  image: string;
  description: string;
};

export type PaymentMethod = {
  id: string;
  name: string;
  description: string;
  icon: string;
  fee: Money;
};

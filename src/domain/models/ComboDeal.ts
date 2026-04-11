export type ComboProduct = {
  productId: number;
  name: string;
};

export type ComboDeal = {
  products: ComboProduct[];
  discountAmount: number;
  label: string;
};

import products from "./products";

export type ComboProduct = {
  productId: number;
  name: string;
};

export type ComboDeal = {
  products: ComboProduct[];
  discountAmount: number;
  label: string;
};

const comboDeals: ComboDeal[] = [
  {
    products: [
      { productId: 1, name: products.find((p) => p.id === 1)?.name ?? "" },
      { productId: 2, name: products.find((p) => p.id === 2)?.name ?? "" },
    ],
    discountAmount: 500,
    label: "Tシャツ＋ジーンズ",
  },
];

export default comboDeals;

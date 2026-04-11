import products from "./products";
import type { ComboDeal } from "../domain/discount";

export type { ComboProduct, ComboDeal } from "../domain/discount";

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

import products from "./products";
import type { ComboDeal } from "../domain/discount";
import { money } from "../domain/money";

export type { ComboProduct, ComboDeal } from "../domain/discount";

const comboDeals: ComboDeal[] = [
  {
    products: [
      { productId: 1, name: products.find((p) => p.id === 1)?.name ?? "" },
      { productId: 2, name: products.find((p) => p.id === 2)?.name ?? "" },
    ],
    discountAmount: money(500),
    label: "Tシャツ＋ジーンズ",
  },
];

export default comboDeals;

import type { ProductRepository, CouponRepository, ComboDealRepository } from "../domain/ports";
import products from "../data/products";
import { findCouponByCode } from "../data/coupons";
import comboDeals from "../data/comboDeals";

// Port の実装: 現在はインメモリデータ。将来 API 化する場合はここだけ差し替える。

export const productRepository: ProductRepository = {
  findAll: () => products,
  findById: (id) => products.find((p) => p.id === id),
};

export const couponRepository: CouponRepository = {
  findByCode: findCouponByCode,
};

export const comboDealRepository: ComboDealRepository = {
  findAll: () => comboDeals,
};

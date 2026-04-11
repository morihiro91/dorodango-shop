import type { Product } from "./types";
import type { CouponDefinition, ComboDeal } from "./discount";

// domain が必要とするデータアクセスのインターフェース
// 実装は adapters/ で行い、application/hooks でバインドする

export interface ProductRepository {
  findAll(): Product[];
  findById(id: number): Product | undefined;
}

export interface CouponRepository {
  findByCode(code: string): CouponDefinition | undefined;
}

export interface ComboDealRepository {
  findAll(): ComboDeal[];
}

import type { Product } from "./types";
import type { CouponDefinition, ComboDeal } from "./discount";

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

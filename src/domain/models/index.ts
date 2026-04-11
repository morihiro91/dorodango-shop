// 後方互換: 新しいドメイン構造への re-export
export type { Product } from "../product";
export type { CartItem } from "../cart";
export type {
  CouponType,
  CouponDefinition,
  AppliedCoupon,
  ComboProduct,
  ComboDeal,
} from "../discount";
export type { PaymentMethod } from "../payment";
export type { OrderItem, OrderData } from "../order";

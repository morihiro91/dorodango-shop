// 後方互換: 新しいドメイン構造への re-export
// data層のバインドが必要な関数はこのファイルは経由せず
// application層で行う
export { getComboDiscount, getComboRecommendation, getComboDiscountLabel } from "../discount";
export type { ComboRecommendation } from "../discount";
export { validateCoupon } from "../discount";
export type { CouponValidationResult } from "../discount";
export { getCouponDiscount, getGrandTotal } from "../discount";
export { createOrderData, generateOrderNumber, formatOrderDate } from "../order";

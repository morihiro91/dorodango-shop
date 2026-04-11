// domain/services への re-export（後方互換）
export { getComboDiscount, getComboRecommendation, getComboDiscountLabel } from "../domain/services/comboDiscount";
export { validateCoupon } from "../domain/services/couponValidation";
export type { CouponValidationResult } from "../domain/services/couponValidation";
export { getCouponDiscount, getGrandTotal } from "../domain/services/pricing";

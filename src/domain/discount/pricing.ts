import type { AppliedCoupon, CouponDefinition, FindCoupon } from "./types";

const calcSingleDiscount = (def: CouponDefinition, sub: number, fee: number): number => {
  switch (def.type) {
    case "fixed":
    case "item_fixed":
    case "target_fixed":
      return def.discountAmount ?? 0;
    case "free":
      return sub + fee;
    case "percent":
      return Math.floor(sub * (def.discountRate ?? 0));
    case "fee_free":
      return fee;
    default:
      return 0;
  }
};

export const calcCouponDiscount = (
  applied: AppliedCoupon[],
  subtotal: number,
  fee: number,
  findCoupon: FindCoupon
): number => {
  if (applied.length === 0) return 0;

  let total = 0;
  for (const coupon of applied) {
    const def = findCoupon(coupon.code);
    if (!def) continue;
    if (def.type === "free") return subtotal + fee;
    total += calcSingleDiscount(def, subtotal, fee);
  }
  return Math.min(total, subtotal + fee);
};

export const grandTotal = (
  subtotal: number,
  fee: number,
  couponDiscount: number,
  comboDiscount: number
): number => Math.max(0, subtotal + fee - couponDiscount - comboDiscount);

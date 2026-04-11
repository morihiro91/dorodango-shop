import type { AppliedCoupon, CouponDefinition } from "./types";

type FindCoupon = (code: string) => CouponDefinition | undefined;

const calcSingleDiscount = (
  definition: CouponDefinition,
  subtotal: number,
  fee: number
): number => {
  switch (definition.type) {
    case "fixed":
    case "item_fixed":
    case "target_fixed":
      return definition.discountAmount ?? 0;
    case "free":
      return subtotal + fee;
    case "percent":
      return Math.floor(subtotal * (definition.discountRate ?? 0));
    case "fee_free":
      return fee;
    default:
      return 0;
  }
};

export const getCouponDiscount = (
  appliedCoupons: AppliedCoupon[],
  subtotal: number,
  fee: number,
  findCoupon: FindCoupon
): number => {
  if (appliedCoupons.length === 0) return 0;

  let totalDiscount = 0;

  for (const coupon of appliedCoupons) {
    const definition = findCoupon(coupon.code);
    if (!definition) continue;

    if (definition.type === "free") {
      return subtotal + fee;
    }

    totalDiscount += calcSingleDiscount(definition, subtotal, fee);
  }

  return Math.min(totalDiscount, subtotal + fee);
};

export const getGrandTotal = (
  subtotal: number,
  fee: number,
  couponDiscount: number,
  comboDiscount: number
): number => Math.max(0, subtotal + fee - couponDiscount - comboDiscount);

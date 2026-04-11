import type { Money } from "../money";
import * as M from "../money";
import type { CouponDefinition, AppliedCoupons, FindCoupon } from "./types";

// 判別共用体による割引計算: 各種別が必要なフィールドを確実に持つ
const calcSingleDiscount = (def: CouponDefinition, subtotal: Money, fee: Money): Money => {
  switch (def.type) {
    case "fixed":
    case "item_fixed":
    case "target_fixed":
      return def.amount;
    case "free":
      return M.add(subtotal, fee);
    case "percent":
      return M.percentOf(subtotal, def.rate);
    case "fee_free":
      return fee;
  }
};

export const calcCouponDiscount = (
  coupons: AppliedCoupons,
  subtotal: Money,
  fee: Money,
  findCoupon: FindCoupon
): Money => {
  if (coupons.items.length === 0) return M.ZERO;

  const ceiling = M.add(subtotal, fee);
  let total = M.ZERO;

  for (const coupon of coupons.items) {
    const def = findCoupon(coupon.code);
    if (!def) continue;
    if (def.type === "free") return ceiling;
    total = M.add(total, calcSingleDiscount(def, subtotal, fee));
  }

  return M.min(total, ceiling);
};

export const grandTotal = (
  subtotal: Money,
  fee: Money,
  couponDiscount: Money,
  comboDiscount: Money
): Money => M.subtract(M.add(subtotal, fee), M.add(couponDiscount, comboDiscount));

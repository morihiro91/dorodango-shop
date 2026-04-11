import type { AppliedCoupon, CouponDefinition, CouponType, FindCoupon } from "./types";

// --- Strategy Pattern: クーポン種別ごとの割引計算 ---
// 新しいクーポン種別を追加する場合はここにエントリを追加するだけでよい（Open/Closed）

type DiscountStrategy = (def: CouponDefinition, subtotal: number, fee: number) => number;

const discountStrategies: Record<CouponType, DiscountStrategy> = {
  fixed: (def) => def.discountAmount ?? 0,
  item_fixed: (def) => def.discountAmount ?? 0,
  target_fixed: (def) => def.discountAmount ?? 0,
  free: (_, subtotal, fee) => subtotal + fee,
  percent: (def, subtotal) => Math.floor(subtotal * (def.discountRate ?? 0)),
  fee_free: (_, _subtotal, fee) => fee,
};

const calcSingleDiscount = (def: CouponDefinition, subtotal: number, fee: number): number =>
  (discountStrategies[def.type] ?? (() => 0))(def, subtotal, fee);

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

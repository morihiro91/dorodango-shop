import type { Cart } from "../cart";
import * as M from "../money";
import type {
  AppliedCoupons,
  CouponDefinition,
  CouponValidationResult,
  FindCoupon,
} from "./types";
import { countByCode, hasCode } from "./types";

const getTargetProductTotal = (cart: Cart, productIds: number[]) =>
  cart.items
    .filter((item) => productIds.includes(item.product.id))
    .reduce((sum, item) => M.add(sum, M.multiply(item.product.price, item.quantity.value)), M.ZERO);

type ValidationRule = (
  def: CouponDefinition,
  cart: Cart,
  applied: AppliedCoupons,
  findCoupon: FindCoupon,
  now: Date
) => string | null;

const checkDuplicate: ValidationRule = (def, _cart, applied) => {
  if (def.type !== "item_fixed" && hasCode(applied, def.code)) {
    return "このクーポンはすでに適用されています。";
  }
  return null;
};

const checkExclusiveGroup: ValidationRule = (def, _cart, applied, findCoupon) => {
  if (!def.exclusiveGroup) return null;
  const conflicting = applied.items.find((c) => {
    if (c.code === def.code) return false;
    return findCoupon(c.code)?.exclusiveGroup === def.exclusiveGroup;
  });
  return conflicting
    ? `「${conflicting.label}」と併用できません。先に解除してください。`
    : null;
};

const checkPerItemLimit: ValidationRule = (def, cart, applied) => {
  if (def.type !== "item_fixed") return null;

  const target = cart.items.find((item) => item.product.id === def.targetProductId);
  if (!target) {
    return `カートに${def.targetProductLabel}が入っていないため、このクーポンは使えません。`;
  }

  const usedCount = countByCode(applied, def.code);
  const maxUses = target.quantity.value * def.maxUsesPerItem;
  if (usedCount >= maxUses) {
    return `${def.targetProductLabel}1つにつき${def.maxUsesPerItem}枚までです。（現在${target.quantity.value}個に対して${usedCount}枚適用済み）`;
  }
  return null;
};

const checkTargetMinimum: ValidationRule = (def, cart) => {
  if (def.type !== "target_fixed") return null;

  const total = getTargetProductTotal(cart, def.targetProductIds);
  if (!M.isPositive(total)) {
    return `対象商品（${def.targetProductLabels}）がカートに入っていません。`;
  }
  if (total.amount < def.minimumTargetTotal.amount) {
    const remaining = M.subtract(def.minimumTargetTotal, total);
    return `対象商品の合計が${M.format(total)}です。${M.format(def.minimumTargetTotal)}以上でご利用いただけます。（あと${M.format(remaining)}）`;
  }
  return null;
};

const checkTimeRestriction: ValidationRule = (def, _cart, _applied, _find, now) => {
  if (def.type !== "fee_free") return null;
  const { startHour, endHour, label } = def.timeRestriction;
  const hour = now.getHours();
  if (hour < startHour || hour >= endHour) {
    const min = String(now.getMinutes()).padStart(2, "0");
    return `このクーポンは${label}限定です。現在の時刻は${hour}:${min}です。${label}にもう一度お試しください。`;
  }
  return null;
};

const validationRules: ValidationRule[] = [
  checkDuplicate,
  checkExclusiveGroup,
  checkPerItemLimit,
  checkTargetMinimum,
  checkTimeRestriction,
];

export const validateCoupon = (
  code: string,
  cart: Cart,
  applied: AppliedCoupons,
  findCoupon: FindCoupon,
  now: Date = new Date()
): CouponValidationResult => {
  const def = findCoupon(code);
  if (!def) return { ok: false, error: "無効なクーポンコードです。" };

  for (const rule of validationRules) {
    const error = rule(def, cart, applied, findCoupon, now);
    if (error) return { ok: false, error };
  }

  return {
    ok: true,
    coupon: { code: def.code, type: def.type, label: def.label },
  };
};

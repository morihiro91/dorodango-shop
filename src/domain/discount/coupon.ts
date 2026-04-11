import type { CartItem } from "../cart";
import type { AppliedCoupon, CouponDefinition, CouponValidationResult, FindCoupon } from "./types";

const getTargetProductTotal = (items: CartItem[], productIds: number[]): number =>
  items
    .filter((item) => productIds.includes(item.product.id))
    .reduce((sum, item) => sum + item.product.price * item.quantity, 0);

type ValidationRule = (
  def: CouponDefinition,
  items: CartItem[],
  applied: AppliedCoupon[],
  findCoupon: FindCoupon,
  now: Date
) => string | null;

const checkDuplicate: ValidationRule = (def, _items, applied) => {
  if (!def.maxUsesPerItem && applied.some((c) => c.code === def.code)) {
    return "このクーポンはすでに適用されています。";
  }
  return null;
};

const checkExclusiveGroup: ValidationRule = (def, _items, applied, findCoupon) => {
  if (!def.exclusiveGroup) return null;
  const conflicting = applied.find((c) => {
    if (c.code === def.code) return false;
    return findCoupon(c.code)?.exclusiveGroup === def.exclusiveGroup;
  });
  return conflicting
    ? `「${conflicting.label}」と併用できません。先に解除してください。`
    : null;
};

const checkPerItemLimit: ValidationRule = (def, items, applied) => {
  if (!def.maxUsesPerItem || !def.requiresProductId) return null;

  const label = def.requiresProductLabel ?? `商品ID:${def.requiresProductId}`;
  const target = items.find((item) => item.product.id === def.requiresProductId);

  if (!target) {
    return `カートに${label}が入っていないため、このクーポンは使えません。`;
  }

  const usedCount = applied.filter((c) => c.code === def.code).length;
  const maxUses = target.quantity * def.maxUsesPerItem;

  if (usedCount >= maxUses) {
    return `${label}1つにつき${def.maxUsesPerItem}枚までです。（現在${target.quantity}個に対して${usedCount}枚適用済み）`;
  }
  return null;
};

const checkTargetMinimum: ValidationRule = (def, items) => {
  if (!def.targetProductIds || !def.minimumTargetTotal) return null;

  const total = getTargetProductTotal(items, def.targetProductIds);
  if (total === 0) {
    return `対象商品（${def.targetProductLabels}）がカートに入っていません。`;
  }
  if (total < def.minimumTargetTotal) {
    const remaining = def.minimumTargetTotal - total;
    return `対象商品の合計が¥${total.toLocaleString()}です。¥${def.minimumTargetTotal.toLocaleString()}以上でご利用いただけます。（あと¥${remaining.toLocaleString()}）`;
  }
  return null;
};

const checkTimeRestriction: ValidationRule = (def, _items, _applied, _find, now) => {
  if (!def.timeRestriction) return null;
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
  items: CartItem[],
  applied: AppliedCoupon[],
  findCoupon: FindCoupon,
  now: Date = new Date()
): CouponValidationResult => {
  const def = findCoupon(code);
  if (!def) return { ok: false, error: "無効なクーポンコードです。" };

  for (const rule of validationRules) {
    const error = rule(def, items, applied, findCoupon, now);
    if (error) return { ok: false, error };
  }

  return {
    ok: true,
    coupon: { code: def.code, type: def.type, label: def.label },
  };
};

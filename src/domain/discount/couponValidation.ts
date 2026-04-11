import type { CartItem } from "../cart";
import type { AppliedCoupon, CouponDefinition, CouponValidationResult } from "./types";

type FindCoupon = (code: string) => CouponDefinition | undefined;

const getTargetProductTotal = (
  cartItems: CartItem[],
  productIds: number[]
): number =>
  cartItems
    .filter((item) => productIds.includes(item.product.id))
    .reduce((sum, item) => sum + item.product.price * item.quantity, 0);

const checkDuplicate = (
  definition: CouponDefinition,
  appliedCoupons: AppliedCoupon[]
): string | null => {
  const appliedCount = appliedCoupons.filter((c) => c.code === definition.code).length;
  if (!definition.maxUsesPerItem && appliedCount > 0) {
    return "このクーポンはすでに適用されています。";
  }
  return null;
};

const checkExclusiveGroup = (
  definition: CouponDefinition,
  appliedCoupons: AppliedCoupon[],
  findCoupon: FindCoupon
): string | null => {
  if (!definition.exclusiveGroup) return null;

  const conflicting = appliedCoupons.find((c) => {
    if (c.code === definition.code) return false;
    const def = findCoupon(c.code);
    return def?.exclusiveGroup === definition.exclusiveGroup;
  });

  return conflicting
    ? `「${conflicting.label}」と併用できません。先に解除してください。`
    : null;
};

const checkPerItemLimit = (
  definition: CouponDefinition,
  cartItems: CartItem[],
  appliedCoupons: AppliedCoupon[]
): string | null => {
  if (!definition.maxUsesPerItem || !definition.requiresProductId) return null;

  const productLabel = definition.requiresProductLabel ?? `商品ID:${definition.requiresProductId}`;
  const targetItem = cartItems.find(
    (item) => item.product.id === definition.requiresProductId
  );

  if (!targetItem) {
    return `カートに${productLabel}が入っていないため、このクーポンは使えません。`;
  }

  const appliedCount = appliedCoupons.filter((c) => c.code === definition.code).length;
  const maxUses = targetItem.quantity * definition.maxUsesPerItem;

  if (appliedCount >= maxUses) {
    return `${productLabel}1つにつき${definition.maxUsesPerItem}枚までです。（現在${targetItem.quantity}個に対して${appliedCount}枚適用済み）`;
  }

  return null;
};

const checkTargetMinimum = (
  definition: CouponDefinition,
  cartItems: CartItem[]
): string | null => {
  if (!definition.targetProductIds || !definition.minimumTargetTotal) return null;

  const targetTotal = getTargetProductTotal(cartItems, definition.targetProductIds);

  if (targetTotal === 0) {
    return `対象商品（${definition.targetProductLabels}）がカートに入っていません。`;
  }

  if (targetTotal < definition.minimumTargetTotal) {
    const remaining = definition.minimumTargetTotal - targetTotal;
    return `対象商品の合計が¥${targetTotal.toLocaleString()}です。¥${definition.minimumTargetTotal.toLocaleString()}以上でご利用いただけます。（あと¥${remaining.toLocaleString()}）`;
  }

  return null;
};

const checkTimeRestriction = (
  definition: CouponDefinition,
  now: Date
): string | null => {
  if (!definition.timeRestriction) return null;

  const { startHour, endHour, label } = definition.timeRestriction;
  const currentHour = now.getHours();

  if (currentHour < startHour || currentHour >= endHour) {
    const minutes = String(now.getMinutes()).padStart(2, "0");
    return `このクーポンは${label}限定です。現在の時刻は${currentHour}:${minutes}です。${label}にもう一度お試しください。`;
  }

  return null;
};

type ValidationRule = (
  definition: CouponDefinition,
  cartItems: CartItem[],
  appliedCoupons: AppliedCoupon[],
  findCoupon: FindCoupon,
  now: Date
) => string | null;

const rules: ValidationRule[] = [
  (def, _cart, applied) => checkDuplicate(def, applied),
  (def, _cart, applied, findCoupon) => checkExclusiveGroup(def, applied, findCoupon),
  (def, cart, applied) => checkPerItemLimit(def, cart, applied),
  (def, cart) => checkTargetMinimum(def, cart),
  (def, _cart, _applied, _find, now) => checkTimeRestriction(def, now),
];

export const validateCoupon = (
  code: string,
  cartItems: CartItem[],
  appliedCoupons: AppliedCoupon[],
  findCoupon: FindCoupon,
  now: Date = new Date()
): CouponValidationResult => {
  const definition = findCoupon(code);
  if (!definition) {
    return { ok: false, error: "無効なクーポンコードです。" };
  }

  for (const rule of rules) {
    const error = rule(definition, cartItems, appliedCoupons, findCoupon, now);
    if (error) return { ok: false, error };
  }

  return {
    ok: true,
    coupon: {
      code: definition.code,
      type: definition.type,
      label: definition.label,
    },
  };
};

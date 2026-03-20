import { CartItem } from "../context/CartContext";
import {
  AppliedCoupon,
  CouponDefinition,
  findCouponByCode,
} from "../data/coupons";

const COMBO_PRODUCT_IDS = [1, 2] as const;
const COMBO_DISCOUNT_AMOUNT = 500;

const cartHasProduct = (cartItems: CartItem[], productId: number): boolean =>
  cartItems.some((item) => item.product.id === productId);

export const getComboDiscount = (cartItems: CartItem[]): number => {
  if (cartItems.length === 0) return 0;
  const hasAll = COMBO_PRODUCT_IDS.every((id) => cartHasProduct(cartItems, id));
  return hasAll ? COMBO_DISCOUNT_AMOUNT : 0;
};

export const getComboRecommendation = (
  cartItems: CartItem[]
): { recommendProductId: number; currentProductName: string } | null => {
  if (cartItems.length === 0) return null;

  const hasTshirt = cartHasProduct(cartItems, 1);
  const hasJeans = cartHasProduct(cartItems, 2);

  if (hasTshirt && !hasJeans) {
    return { recommendProductId: 2, currentProductName: "プレミアムTシャツ" };
  }
  if (hasJeans && !hasTshirt) {
    return { recommendProductId: 1, currentProductName: "デニムジーンズ" };
  }
  return null;
};

const getTargetProductTotal = (
  cartItems: CartItem[],
  productIds: number[]
): number =>
  cartItems
    .filter((item) => productIds.includes(item.product.id))
    .reduce((sum, item) => sum + item.product.price * item.quantity, 0);

export type CouponValidationResult =
  | { ok: true; coupon: AppliedCoupon }
  | { ok: false; error: string };

export const validateCoupon = (
  code: string,
  cartItems: CartItem[],
  appliedCoupons: AppliedCoupon[],
  now: Date = new Date()
): CouponValidationResult => {
  const definition = findCouponByCode(code);
  if (!definition) {
    return { ok: false, error: "無効なクーポンコードです。" };
  }

  const appliedCount = appliedCoupons.filter((c) => c.code === code).length;

  if (!definition.maxUsesPerItem && appliedCount > 0) {
    return { ok: false, error: "このクーポンはすでに適用されています。" };
  }

  if (definition.exclusiveGroup) {
    const conflicting = appliedCoupons.find((c) => {
      if (c.code === code) return false;
      const def = findCouponByCode(c.code);
      return def?.exclusiveGroup === definition.exclusiveGroup;
    });
    if (conflicting) {
      return {
        ok: false,
        error: `「${conflicting.label}」と併用できません。先に解除してください。`,
      };
    }
  }

  if (definition.maxUsesPerItem && definition.requiresProductId) {
    const targetItem = cartItems.find(
      (item) => item.product.id === definition.requiresProductId
    );
    if (!targetItem) {
      return {
        ok: false,
        error: "カートにデニムジーンズが入っていないため、このクーポンは使えません。",
      };
    }
    const maxUses = targetItem.quantity * definition.maxUsesPerItem;
    if (appliedCount >= maxUses) {
      return {
        ok: false,
        error: `デニムジーンズ1つにつき1枚までです。（現在${targetItem.quantity}個に対して${appliedCount}枚適用済み）`,
      };
    }
  }

  if (definition.targetProductIds && definition.minimumTargetTotal) {
    const targetTotal = getTargetProductTotal(
      cartItems,
      definition.targetProductIds
    );
    if (targetTotal === 0) {
      return {
        ok: false,
        error: `対象商品（${definition.targetProductLabels}）がカートに入っていません。`,
      };
    }
    if (targetTotal < definition.minimumTargetTotal) {
      const remaining = definition.minimumTargetTotal - targetTotal;
      return {
        ok: false,
        error: `対象商品の合計が¥${targetTotal.toLocaleString()}です。¥${definition.minimumTargetTotal.toLocaleString()}以上でご利用いただけます。（あと¥${remaining.toLocaleString()}）`,
      };
    }
  }

  if (definition.timeRestriction) {
    const { startHour, endHour, label } = definition.timeRestriction;
    const currentHour = now.getHours();
    if (currentHour < startHour || currentHour >= endHour) {
      const minutes = String(now.getMinutes()).padStart(2, "0");
      return {
        ok: false,
        error: `このクーポンは${label}限定です。現在の時刻は${currentHour}:${minutes}です。${label}にもう一度お試しください。`,
      };
    }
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
  fee: number
): number => {
  if (appliedCoupons.length === 0) return 0;

  let totalDiscount = 0;

  for (const coupon of appliedCoupons) {
    const definition = findCouponByCode(coupon.code);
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

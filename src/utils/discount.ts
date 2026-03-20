// 割引計算ユーティリティ
// セット割引・クーポン割引・総合計の計算ロジックを集約する

import { CartItem } from "../context/CartContext";
import {
  AppliedCoupon,
  CouponDefinition,
  findCouponByCode,
} from "../data/coupons";

// セット割引の定数
const COMBO_PRODUCT_IDS = [1, 2] as const; // Tシャツ + ジーンズ
const COMBO_DISCOUNT_AMOUNT = 500;

// カートに指定商品IDが含まれるか判定する
const cartHasProduct = (cartItems: CartItem[], productId: number): boolean => {
  return cartItems.some((item) => item.product.id === productId);
};

// セット割引額を計算する（Tシャツ + ジーンズで500円引き）
export const getComboDiscount = (cartItems: CartItem[]): number => {
  if (cartItems.length === 0) return 0;

  const hasAll = COMBO_PRODUCT_IDS.every((id) =>
    cartHasProduct(cartItems, id)
  );
  return hasAll ? COMBO_DISCOUNT_AMOUNT : 0;
};

// セット割引のおすすめ情報を返す（片方だけカートにある場合）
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

// 対象商品の合計金額を計算する
const getTargetProductTotal = (
  cartItems: CartItem[],
  productIds: number[]
): number => {
  return cartItems
    .filter((item) => productIds.includes(item.product.id))
    .reduce((sum, item) => sum + item.product.price * item.quantity, 0);
};

// クーポン適用時のバリデーション結果
export type CouponValidationResult =
  | { ok: true; coupon: AppliedCoupon }
  | { ok: false; error: string };

// クーポンコードを検証して適用可能か判定する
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

  // 併用不可チェック
  if (definition.exclusiveGroup) {
    const alreadySame = appliedCoupons.some((c) => c.code === code);
    if (alreadySame) {
      return { ok: false, error: "このクーポンはすでに適用されています。" };
    }

    const conflicting = appliedCoupons.find((c) => {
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

  // 商品個数制限チェック（3333: ジーンズ1つにつき1枚）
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

    const appliedCount = appliedCoupons.filter(
      (c) => c.code === code
    ).length;
    if (appliedCount >= targetItem.quantity) {
      return {
        ok: false,
        error: `デニムジーンズ1つにつき1枚までです。（現在${targetItem.quantity}個に対して${appliedCount}枚適用済み）`,
      };
    }
  }

  // 対象商品・最低金額チェック（5555, 6666）
  if (definition.targetProductIds && definition.minimumTargetTotal) {
    const alreadyApplied = appliedCoupons.some((c) => c.code === code);
    if (alreadyApplied) {
      return { ok: false, error: "このクーポンはすでに適用されています。" };
    }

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
      return {
        ok: false,
        error: `対象商品の合計が¥${targetTotal.toLocaleString()}です。¥${definition.minimumTargetTotal.toLocaleString()}以上でご利用いただけます。（あと¥${(definition.minimumTargetTotal - targetTotal).toLocaleString()}）`,
      };
    }
  }

  // 時間帯制限チェック（7777）
  if (definition.timeRestriction) {
    const alreadyApplied = appliedCoupons.some((c) => c.code === code);
    if (alreadyApplied) {
      return { ok: false, error: "このクーポンはすでに適用されています。" };
    }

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
    coupon: { code: definition.code, type: definition.type, label: definition.label },
  };
};

// 単一クーポンの割引額を計算する
const calcSingleCouponDiscount = (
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

// 適用済みクーポン全体の割引額を計算する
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
      // 全額無料の場合はこれ以上計算不要
      return subtotal + fee;
    }

    totalDiscount += calcSingleCouponDiscount(definition, subtotal, fee);
  }

  // 割引額が合計を超えないようにする
  return Math.min(totalDiscount, subtotal + fee);
};

// 総合計金額を計算する
export const getGrandTotal = (
  subtotal: number,
  fee: number,
  couponDiscount: number,
  comboDiscount: number
): number => {
  return Math.max(0, subtotal + fee - couponDiscount - comboDiscount);
};

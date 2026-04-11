import type { Money } from "../money";

// --- 区分オブジェクト: クーポン定義（判別共用体） ---
// 種別ごとに必要なフィールドだけを持つ。optional 地獄を排除。

type CouponBase = {
  code: string;
  label: string;
  exclusiveGroup?: string;
};

export type FixedCoupon = CouponBase & {
  type: "fixed";
  amount: Money;
};

export type FreeCoupon = CouponBase & {
  type: "free";
};

export type PercentCoupon = CouponBase & {
  type: "percent";
  rate: number;
};

export type ItemFixedCoupon = CouponBase & {
  type: "item_fixed";
  amount: Money;
  targetProductId: number;
  targetProductLabel: string;
  maxUsesPerItem: number;
};

export type TargetFixedCoupon = CouponBase & {
  type: "target_fixed";
  amount: Money;
  targetProductIds: number[];
  minimumTargetTotal: Money;
  targetProductLabels: string;
};

export type FeeFreeCoupon = CouponBase & {
  type: "fee_free";
  timeRestriction: { startHour: number; endHour: number; label: string };
};

export type CouponDefinition =
  | FixedCoupon
  | FreeCoupon
  | PercentCoupon
  | ItemFixedCoupon
  | TargetFixedCoupon
  | FeeFreeCoupon;

export type CouponType = CouponDefinition["type"];

export type AppliedCoupon = {
  readonly code: string;
  readonly type: CouponType;
  readonly label: string;
};

// --- ファーストクラスコレクション: 適用済みクーポン ---

export type AppliedCoupons = {
  readonly items: readonly AppliedCoupon[];
};

export const emptyCoupons: AppliedCoupons = { items: [] };

export const addCoupon = (coupons: AppliedCoupons, coupon: AppliedCoupon): AppliedCoupons => ({
  items: [...coupons.items, coupon],
});

export const removeCouponAt = (coupons: AppliedCoupons, index: number): AppliedCoupons => ({
  items: coupons.items.filter((_, i) => i !== index),
});

export const hasCode = (coupons: AppliedCoupons, code: string): boolean =>
  coupons.items.some((c) => c.code === code);

export const countByCode = (coupons: AppliedCoupons, code: string): number =>
  coupons.items.filter((c) => c.code === code).length;

// --- その他の型 ---

export type ComboProduct = {
  productId: number;
  name: string;
};

export type ComboDeal = {
  products: ComboProduct[];
  discountAmount: Money;
  label: string;
};

export type CouponValidationResult =
  | { ok: true; coupon: AppliedCoupon }
  | { ok: false; error: string };

export type ComboRecommendation = {
  recommendProductId: number;
  currentProductName: string;
};

export type FindCoupon = (code: string) => CouponDefinition | undefined;

export type CouponType =
  | "fixed"
  | "free"
  | "percent"
  | "item_fixed"
  | "target_fixed"
  | "fee_free";

export type CouponDefinition = {
  code: string;
  type: CouponType;
  label: string;
  discountAmount?: number;
  discountRate?: number;
  exclusiveGroup?: string;
  maxUsesPerItem?: number;
  requiresProductId?: number;
  requiresProductLabel?: string;
  targetProductIds?: number[];
  minimumTargetTotal?: number;
  targetProductLabels?: string;
  timeRestriction?: { startHour: number; endHour: number; label: string };
};

export type AppliedCoupon = {
  code: string;
  type: CouponType;
  label: string;
};

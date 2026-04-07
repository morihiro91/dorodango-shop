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

const couponDefinitions: CouponDefinition[] = [
  {
    code: "0000",
    type: "fixed",
    label: "100円引きクーポン",
    discountAmount: 100,
    exclusiveGroup: "basic",
  },
  {
    code: "1111",
    type: "free",
    label: "全額無料クーポン",
    exclusiveGroup: "basic",
  },
  {
    code: "2222",
    type: "percent",
    label: "10%OFFクーポン",
    discountRate: 0.1,
    exclusiveGroup: "basic",
  },
  {
    code: "3333",
    type: "item_fixed",
    label: "デニムジーンズ1000円引き",
    discountAmount: 1000,
    requiresProductId: 2,
    requiresProductLabel: "デニムジーンズ",
    maxUsesPerItem: 1,
  },
  {
    code: "5555",
    type: "target_fixed",
    label: "小物2,400円以上で400円OFF",
    discountAmount: 400,
    targetProductIds: [4, 6, 7, 8],
    minimumTargetTotal: 2400,
    targetProductLabels: "トートバッグ、キャップ、ネクタイ、ソックス",
  },
  {
    code: "6666",
    type: "target_fixed",
    label: "ウェア14,000円以上で2,000円OFF",
    discountAmount: 2000,
    targetProductIds: [1, 2, 3, 5],
    minimumTargetTotal: 14000,
    targetProductLabels: "Tシャツ、ジーンズ、スニーカー、セーター",
  },
  {
    code: "7777",
    type: "fee_free",
    label: "ランチタイム限定 決済手数料無料",
    timeRestriction: {
      startHour: 12,
      endHour: 16,
      label: "ランチタイム（12:00〜16:00）",
    },
  },
];

export const findCouponByCode = (
  code: string
): CouponDefinition | undefined => {
  return couponDefinitions.find((c) => c.code === code);
};

export default couponDefinitions;

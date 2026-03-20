// クーポン定義
// 各クーポンのルール（割引額、適用条件、制限）をデータとして管理する

export type CouponType =
  | "fixed"
  | "free"
  | "percent"
  | "item_fixed"
  | "target_fixed"
  | "fee_free";

// クーポン定義の型
export type CouponDefinition = {
  code: string;
  type: CouponType;
  label: string;
  // 割引額（fixed/item_fixed/target_fixed で使用）
  discountAmount?: number;
  // 割引率（percent で使用、0.1 = 10%）
  discountRate?: number;
  // 併用不可グループ（同じグループのクーポンは1つしか使えない）
  exclusiveGroup?: string;
  // 最大使用回数（未指定は1回）
  maxUses?: number;
  // "per_item" の場合、requiresProductId の商品数まで使用可能
  maxUsesPerItem?: number;
  // カートに必要な商品ID
  requiresProductId?: number;
  // 対象商品IDリスト（target_fixed で使用）
  targetProductIds?: number[];
  // 対象商品の最低購入金額
  minimumTargetTotal?: number;
  // 対象商品カテゴリ名（エラーメッセージ用）
  targetCategoryLabel?: string;
  // 対象商品名リスト（エラーメッセージ用）
  targetProductLabels?: string;
  // 時間帯制限（startHour <= h < endHour）
  timeRestriction?: { startHour: number; endHour: number; label: string };
};

// 適用済みクーポンの型
export type AppliedCoupon = {
  code: string;
  type: CouponType;
  label: string;
};

// クーポン定義一覧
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
    maxUsesPerItem: 2, // 商品ID:2（ジーンズ）1つにつき1枚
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

// コードからクーポン定義を検索する
export const findCouponByCode = (
  code: string
): CouponDefinition | undefined => {
  return couponDefinitions.find((c) => c.code === code);
};

// 指定コードが併用不可グループに属するかを返す
export const getExclusiveGroup = (code: string): string | undefined => {
  return findCouponByCode(code)?.exclusiveGroup;
};

export default couponDefinitions;

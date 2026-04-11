import type { CouponDefinition } from "../domain/discount";

export type { CouponType, CouponDefinition, AppliedCoupon } from "../domain/discount";

export type CouponDisplayInfo = {
  code: string;
  label: string;
  description: string;
  condition: string;
  icon: string;
  color: string;
};

type CouponEntry = CouponDefinition & {
  display: {
    description: string;
    condition: string;
    icon: string;
    color: string;
  };
};

const couponEntries: CouponEntry[] = [
  {
    code: "0000",
    type: "fixed",
    label: "100円引きクーポン",
    discountAmount: 100,
    exclusiveGroup: "basic",
    display: {
      description: "ご注文金額から100円割引されます。",
      condition: "他の割引クーポン（1111, 2222）とは併用不可",
      icon: "🏷️",
      color: "#3498db",
    },
  },
  {
    code: "1111",
    type: "free",
    label: "全額無料クーポン",
    exclusiveGroup: "basic",
    display: {
      description: "ご注文金額＋決済手数料がすべて無料になります。",
      condition: "他の割引クーポン（0000, 2222）とは併用不可",
      icon: "🎁",
      color: "#e74c3c",
    },
  },
  {
    code: "2222",
    type: "percent",
    label: "10%OFFクーポン",
    discountRate: 0.1,
    exclusiveGroup: "basic",
    display: {
      description: "商品合計金額から10%割引されます。",
      condition: "他の割引クーポン（0000, 1111）とは併用不可",
      icon: "💎",
      color: "#9b59b6",
    },
  },
  {
    code: "3333",
    type: "item_fixed",
    label: "デニムジーンズ1,000円引き",
    discountAmount: 1000,
    requiresProductId: 2,
    requiresProductLabel: "デニムジーンズ",
    maxUsesPerItem: 1,
    display: {
      description: "デニムジーンズ1つにつき1,000円割引されます。複数枚使用可能。",
      condition: "カートにデニムジーンズが必要",
      icon: "👖",
      color: "#2980b9",
    },
  },
  {
    code: "5555",
    type: "target_fixed",
    label: "小物2,400円以上で400円OFF",
    discountAmount: 400,
    targetProductIds: [4, 6, 7, 8],
    minimumTargetTotal: 2400,
    targetProductLabels: "トートバッグ、キャップ、ネクタイ、ソックス",
    display: {
      description: "トートバッグ、キャップ、ネクタイ、ソックスが対象。",
      condition: "対象商品の合計が2,400円以上で利用可能",
      icon: "👜",
      color: "#e67e22",
    },
  },
  {
    code: "6666",
    type: "target_fixed",
    label: "ウェア14,000円以上で2,000円OFF",
    discountAmount: 2000,
    targetProductIds: [1, 2, 3, 5],
    minimumTargetTotal: 14000,
    targetProductLabels: "Tシャツ、ジーンズ、スニーカー、セーター",
    display: {
      description: "Tシャツ、ジーンズ、スニーカー、セーターが対象。",
      condition: "対象商品の合計が14,000円以上で利用可能",
      icon: "👟",
      color: "#27ae60",
    },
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
    display: {
      description: "決済手数料が全額無料になります。",
      condition: "12:00〜16:00の時間帯のみ利用可能",
      icon: "🎰",
      color: "#f39c12",
    },
  },
];

// ドメインロジック用（display情報を除外）
const couponDefinitions: CouponDefinition[] = couponEntries.map(
  ({ display, ...def }) => def
);

// UI表示用
export const couponDisplayList: CouponDisplayInfo[] = couponEntries.map(
  (entry) => ({
    code: entry.code,
    label: entry.label,
    ...entry.display,
  })
);

export const findCouponByCode = (
  code: string
): CouponDefinition | undefined => {
  return couponDefinitions.find((c) => c.code === code);
};

export default couponDefinitions;

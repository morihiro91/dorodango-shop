export type CouponDisplayInfo = {
  code: string;
  name: string;
  description: string;
  condition: string;
  icon: string;
  color: string;
};

const couponDisplayList: CouponDisplayInfo[] = [
  {
    code: "0000",
    name: "100円引きクーポン",
    description: "ご注文金額から100円割引されます。",
    condition: "他の割引クーポン（1111, 2222）とは併用不可",
    icon: "🏷️",
    color: "#3498db",
  },
  {
    code: "1111",
    name: "全額無料クーポン",
    description: "ご注文金額＋決済手数料がすべて無料になります。",
    condition: "他の割引クーポン（0000, 2222）とは併用不可",
    icon: "🎁",
    color: "#e74c3c",
  },
  {
    code: "2222",
    name: "10%OFFクーポン",
    description: "商品合計金額から10%割引されます。",
    condition: "他の割引クーポン（0000, 1111）とは併用不可",
    icon: "💎",
    color: "#9b59b6",
  },
  {
    code: "3333",
    name: "デニムジーンズ1,000円引き",
    description: "デニムジーンズ1つにつき1,000円割引されます。複数枚使用可能。",
    condition: "カートにデニムジーンズが必要",
    icon: "👖",
    color: "#2980b9",
  },
  {
    code: "5555",
    name: "小物・アクセサリー 400円OFF",
    description: "トートバッグ、キャップ、ネクタイ、ソックスが対象。",
    condition: "対象商品の合計が2,400円以上で利用可能",
    icon: "👜",
    color: "#e67e22",
  },
  {
    code: "6666",
    name: "ウェア・シューズ 2,000円OFF",
    description: "Tシャツ、ジーンズ、スニーカー、セーターが対象。",
    condition: "対象商品の合計が14,000円以上で利用可能",
    icon: "👟",
    color: "#27ae60",
  },
  {
    code: "7777",
    name: "ランチタイム限定 決済手数料無料",
    description: "決済手数料が全額無料になります。",
    condition: "12:00〜16:00の時間帯のみ利用可能",
    icon: "🎰",
    color: "#f39c12",
  },
];

export default couponDisplayList;

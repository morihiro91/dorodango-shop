import { money, type Money } from "../domain/money";

export type ShippingMethod = {
  id: string;
  name: string;
  description: string;
  price: Money;
  deliveryDays: string;
  icon: string;
  freeShippingEligible: boolean;
};

const shippingMethods: ShippingMethod[] = [
  {
    id: "nekopos",
    name: "ネコポス",
    description: "ポストに届くから受け取り不要。小さい荷物に最適。A4サイズ・厚さ3cm以内。",
    price: money(385),
    deliveryDays: "1〜2日",
    icon: "🐱",
    freeShippingEligible: true,
  },
  {
    id: "takkyubin",
    name: "宅急便",
    description: "対面でのお届け。日時指定が可能です。",
    price: money(930),
    deliveryDays: "1〜2日",
    icon: "🚚",
    freeShippingEligible: true,
  },
  {
    id: "takkyubin_compact",
    name: "宅急便コンパクト",
    description: "専用BOXで届く宅急便。小〜中サイズの荷物に。",
    price: money(610),
    deliveryDays: "1〜2日",
    icon: "📦",
    freeShippingEligible: false,
  },
  {
    id: "yu_packet",
    name: "ゆうパケット",
    description: "郵便受けに届く配送方法。厚さ3cm以内・1kg以内。",
    price: money(250),
    deliveryDays: "2〜3日",
    icon: "📮",
    freeShippingEligible: false,
  },
  {
    id: "yu_pack",
    name: "ゆうパック",
    description: "日本郵便の宅配便。大きい荷物にも対応。日時指定OK。",
    price: money(870),
    deliveryDays: "1〜3日",
    icon: "📫",
    freeShippingEligible: false,
  },
  {
    id: "click_post",
    name: "クリックポスト",
    description: "全国一律料金でポスト投函。追跡番号付き。長辺34cm以内・厚さ3cm以内。",
    price: money(185),
    deliveryDays: "2〜4日",
    icon: "✉️",
    freeShippingEligible: false,
  },
  {
    id: "sagawa_express",
    name: "佐川急便",
    description: "飛脚宅配便。大型の荷物にも対応可能。",
    price: money(990),
    deliveryDays: "1〜3日",
    icon: "🏃",
    freeShippingEligible: false,
  },
];

export default shippingMethods;

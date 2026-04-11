import type { CartItem } from "./cart";

// --- 割引に関する型 ---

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

export type ComboProduct = {
  productId: number;
  name: string;
};

export type ComboDeal = {
  products: ComboProduct[];
  discountAmount: number;
  label: string;
};

export type CouponValidationResult =
  | { ok: true; coupon: AppliedCoupon }
  | { ok: false; error: string };

export type ComboRecommendation = {
  recommendProductId: number;
  currentProductName: string;
};

// クーポン定義を引く関数の型（data層から注入される）
type FindCoupon = (code: string) => CouponDefinition | undefined;

// --- コンボ割引 ---

const cartHasProduct = (items: CartItem[], productId: number): boolean =>
  items.some((item) => item.product.id === productId);

const matchesDeal = (items: CartItem[], deal: ComboDeal): boolean =>
  deal.products.every((p) => cartHasProduct(items, p.productId));

export const calcComboDiscount = (items: CartItem[], deals: ComboDeal[]): number => {
  if (items.length === 0) return 0;
  return deals
    .filter((deal) => matchesDeal(items, deal))
    .reduce((sum, deal) => sum + deal.discountAmount, 0);
};

export const findComboRecommendation = (
  items: CartItem[],
  deals: ComboDeal[]
): ComboRecommendation | null => {
  if (items.length === 0) return null;

  for (const deal of deals) {
    const present = deal.products.filter((p) => cartHasProduct(items, p.productId));
    const missing = deal.products.filter((p) => !cartHasProduct(items, p.productId));

    if (present.length === deal.products.length - 1 && missing.length === 1) {
      return {
        recommendProductId: missing[0].productId,
        currentProductName: present[0].name,
      };
    }
  }

  return null;
};

export const comboDiscountLabel = (items: CartItem[], deals: ComboDeal[]): string | null => {
  const matched = deals.find((deal) => matchesDeal(items, deal));
  return matched ? `セット割引（${matched.label}）` : null;
};

// --- クーポンバリデーション ---

const getTargetProductTotal = (items: CartItem[], productIds: number[]): number =>
  items
    .filter((item) => productIds.includes(item.product.id))
    .reduce((sum, item) => sum + item.product.price * item.quantity, 0);

type ValidationRule = (
  def: CouponDefinition,
  items: CartItem[],
  applied: AppliedCoupon[],
  findCoupon: FindCoupon,
  now: Date
) => string | null;

const checkDuplicate: ValidationRule = (def, _items, applied) => {
  if (!def.maxUsesPerItem && applied.some((c) => c.code === def.code)) {
    return "このクーポンはすでに適用されています。";
  }
  return null;
};

const checkExclusiveGroup: ValidationRule = (def, _items, applied, findCoupon) => {
  if (!def.exclusiveGroup) return null;
  const conflicting = applied.find((c) => {
    if (c.code === def.code) return false;
    return findCoupon(c.code)?.exclusiveGroup === def.exclusiveGroup;
  });
  return conflicting
    ? `「${conflicting.label}」と併用できません。先に解除してください。`
    : null;
};

const checkPerItemLimit: ValidationRule = (def, items, applied) => {
  if (!def.maxUsesPerItem || !def.requiresProductId) return null;

  const label = def.requiresProductLabel ?? `商品ID:${def.requiresProductId}`;
  const target = items.find((item) => item.product.id === def.requiresProductId);

  if (!target) {
    return `カートに${label}が入っていないため、このクーポンは使えません。`;
  }

  const usedCount = applied.filter((c) => c.code === def.code).length;
  const maxUses = target.quantity * def.maxUsesPerItem;

  if (usedCount >= maxUses) {
    return `${label}1つにつき${def.maxUsesPerItem}枚までです。（現在${target.quantity}個に対して${usedCount}枚適用済み）`;
  }
  return null;
};

const checkTargetMinimum: ValidationRule = (def, items) => {
  if (!def.targetProductIds || !def.minimumTargetTotal) return null;

  const total = getTargetProductTotal(items, def.targetProductIds);
  if (total === 0) {
    return `対象商品（${def.targetProductLabels}）がカートに入っていません。`;
  }
  if (total < def.minimumTargetTotal) {
    const remaining = def.minimumTargetTotal - total;
    return `対象商品の合計が¥${total.toLocaleString()}です。¥${def.minimumTargetTotal.toLocaleString()}以上でご利用いただけます。（あと¥${remaining.toLocaleString()}）`;
  }
  return null;
};

const checkTimeRestriction: ValidationRule = (def, _items, _applied, _find, now) => {
  if (!def.timeRestriction) return null;
  const { startHour, endHour, label } = def.timeRestriction;
  const hour = now.getHours();
  if (hour < startHour || hour >= endHour) {
    const min = String(now.getMinutes()).padStart(2, "0");
    return `このクーポンは${label}限定です。現在の時刻は${hour}:${min}です。${label}にもう一度お試しください。`;
  }
  return null;
};

const validationRules: ValidationRule[] = [
  checkDuplicate,
  checkExclusiveGroup,
  checkPerItemLimit,
  checkTargetMinimum,
  checkTimeRestriction,
];

export const validateCoupon = (
  code: string,
  items: CartItem[],
  applied: AppliedCoupon[],
  findCoupon: FindCoupon,
  now: Date = new Date()
): CouponValidationResult => {
  const def = findCoupon(code);
  if (!def) return { ok: false, error: "無効なクーポンコードです。" };

  for (const rule of validationRules) {
    const error = rule(def, items, applied, findCoupon, now);
    if (error) return { ok: false, error };
  }

  return {
    ok: true,
    coupon: { code: def.code, type: def.type, label: def.label },
  };
};

// --- 割引額の計算 ---

const calcSingleDiscount = (def: CouponDefinition, sub: number, fee: number): number => {
  switch (def.type) {
    case "fixed":
    case "item_fixed":
    case "target_fixed":
      return def.discountAmount ?? 0;
    case "free":
      return sub + fee;
    case "percent":
      return Math.floor(sub * (def.discountRate ?? 0));
    case "fee_free":
      return fee;
    default:
      return 0;
  }
};

export const calcCouponDiscount = (
  applied: AppliedCoupon[],
  subtotal: number,
  fee: number,
  findCoupon: FindCoupon
): number => {
  if (applied.length === 0) return 0;

  let total = 0;
  for (const coupon of applied) {
    const def = findCoupon(coupon.code);
    if (!def) continue;
    if (def.type === "free") return subtotal + fee;
    total += calcSingleDiscount(def, subtotal, fee);
  }
  return Math.min(total, subtotal + fee);
};

export const grandTotal = (
  subtotal: number,
  fee: number,
  couponDiscount: number,
  comboDiscount: number
): number => Math.max(0, subtotal + fee - couponDiscount - comboDiscount);

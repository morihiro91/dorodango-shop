import type { Cart } from "../cart";
import { money } from "../money";
import { quantity } from "../quantity";
import type { AppliedCoupon, AppliedCoupons, CouponValidationResult } from "../discount";
import {
  calcComboDiscount,
  findComboRecommendation,
  validateCoupon,
  calcCouponDiscount,
  grandTotal,
  emptyCoupons,
  addCoupon,
} from "../discount";
import comboDeals from "../../data/comboDeals";
import { findCouponByCode } from "../../data/coupons";

const makeCart = (...entries: [number, number, number][]): Cart => ({
  items: entries.map(([id, price, qty]) => ({
    product: { id, name: `商品${id}`, price: money(price), image: "", description: "" },
    quantity: quantity(qty),
  })),
});

const tshirt = (qty = 1) => makeCart([1, 3980, qty]);
const jeans = (qty = 1) => makeCart([2, 7980, qty]);
const sneakers = (qty = 1) => makeCart([3, 12800, qty]);
const toteBag = (qty = 1) => makeCart([4, 2480, qty]);
const socks = (qty = 1) => makeCart([8, 1280, qty]);
const merge = (...carts: Cart[]): Cart => ({ items: carts.flatMap((c) => c.items) });
const emptyCart: Cart = { items: [] };

const applied = (code: string, type: string, label: string): AppliedCoupon =>
  ({ code, type, label } as AppliedCoupon);

const coupons = (...items: AppliedCoupon[]): AppliedCoupons =>
  items.reduce((acc, c) => addCoupon(acc, c), emptyCoupons);

const find = findCouponByCode;
const lunchTime = new Date("2026-03-20T13:00:00");
const midnight = new Date("2026-03-20T02:00:00");

const expectOk = (result: CouponValidationResult) => {
  expect(result.ok).toBe(true);
  return (result as { ok: true; coupon: AppliedCoupon }).coupon;
};

const expectError = (result: CouponValidationResult, keyword?: string) => {
  expect(result.ok).toBe(false);
  if (keyword) {
    expect((result as { ok: false; error: string }).error).toContain(keyword);
  }
};

// === calcComboDiscount ===

describe("calcComboDiscount", () => {
  it("空カートは0", () => {
    expect(calcComboDiscount(emptyCart, comboDeals).amount).toBe(0);
  });

  it("Tシャツだけでは割引なし", () => {
    expect(calcComboDiscount(tshirt(), comboDeals).amount).toBe(0);
  });

  it("ジーンズだけでは割引なし", () => {
    expect(calcComboDiscount(jeans(), comboDeals).amount).toBe(0);
  });

  it("Tシャツ+ジーンズで500円引き", () => {
    expect(calcComboDiscount(merge(tshirt(), jeans()), comboDeals).amount).toBe(500);
  });

  it("他の商品が混ざっていても両方あれば500円引き", () => {
    expect(calcComboDiscount(merge(tshirt(), sneakers(), jeans()), comboDeals).amount).toBe(500);
  });
});

// === findComboRecommendation ===

describe("findComboRecommendation", () => {
  it("空カートではnull", () => {
    expect(findComboRecommendation(emptyCart, comboDeals)).toBeNull();
  });

  it("両方あるならnull", () => {
    expect(findComboRecommendation(merge(tshirt(), jeans()), comboDeals)).toBeNull();
  });

  it("どちらもなければnull", () => {
    expect(findComboRecommendation(sneakers(), comboDeals)).toBeNull();
  });

  it("Tシャツだけ → ジーンズをおすすめ", () => {
    expect(findComboRecommendation(tshirt(), comboDeals)).toEqual({
      recommendProductId: 2,
      currentProductName: "プレミアムTシャツ",
    });
  });

  it("ジーンズだけ → Tシャツをおすすめ", () => {
    expect(findComboRecommendation(jeans(), comboDeals)).toEqual({
      recommendProductId: 1,
      currentProductName: "デニムジーンズ",
    });
  });
});

// === validateCoupon ===

describe("validateCoupon", () => {
  const none = emptyCoupons;

  it("存在しないコードはエラー", () => {
    expectError(validateCoupon("9999", emptyCart, none, find), "無効");
  });

  describe("0000: 100円引き", () => {
    it("適用できる", () => {
      const coupon = expectOk(validateCoupon("0000", emptyCart, none, find));
      expect(coupon.code).toBe("0000");
      expect(coupon.type).toBe("fixed");
    });

    it("重複適用できない", () => {
      expectError(
        validateCoupon("0000", emptyCart, coupons(applied("0000", "fixed", "100円引き")), find)
      );
    });
  });

  describe("併用不可グループ", () => {
    const with0000 = coupons(applied("0000", "fixed", "100円引き"));

    it("0000適用中に1111は使えない", () => {
      expectError(validateCoupon("1111", emptyCart, with0000, find), "併用");
    });

    it("0000適用中に2222は使えない", () => {
      expectError(validateCoupon("2222", emptyCart, with0000, find));
    });

    it("0000と3333は併用できる（別グループ）", () => {
      expectOk(validateCoupon("3333", jeans(), with0000, find));
    });
  });

  describe("3333: デニムジーンズ1000円引き", () => {
    it("ジーンズがカートにないとエラー", () => {
      expectError(validateCoupon("3333", tshirt(), none, find), "デニムジーンズ");
    });

    it("ジーンズがあれば適用できる", () => {
      expectOk(validateCoupon("3333", jeans(), none, find));
    });

    it("ジーンズ1個に対して2枚目は使えない", () => {
      const with3333 = coupons(applied("3333", "item_fixed", "ジーンズ1000円引き"));
      expectError(validateCoupon("3333", jeans(1), with3333, find), "1枚まで");
    });

    it("ジーンズ2個なら2枚使える", () => {
      const with3333 = coupons(applied("3333", "item_fixed", "ジーンズ1000円引き"));
      expectOk(validateCoupon("3333", jeans(2), with3333, find));
    });

    it("ジーンズ2個に対して3枚目は使えない", () => {
      const with3333x2 = coupons(
        applied("3333", "item_fixed", "ジーンズ1000円引き"),
        applied("3333", "item_fixed", "ジーンズ1000円引き"),
      );
      expectError(validateCoupon("3333", jeans(2), with3333x2, find));
    });
  });

  describe("5555: 小物2,400円以上で400円OFF", () => {
    it("対象商品がないとエラー", () => {
      expectError(validateCoupon("5555", tshirt(), none, find), "対象商品");
    });

    it("対象商品が2,400円未満だとエラー", () => {
      expectError(validateCoupon("5555", socks(), none, find), "2,400");
    });

    it("対象商品が2,400円以上なら適用できる", () => {
      expectOk(validateCoupon("5555", toteBag(), none, find));
    });

    it("重複適用はできない", () => {
      const with5555 = coupons(applied("5555", "target_fixed", "小物400円OFF"));
      expectError(validateCoupon("5555", toteBag(), with5555, find));
    });
  });

  describe("6666: ウェア14,000円以上で2,000円OFF", () => {
    it("対象商品がないとエラー", () => {
      expectError(validateCoupon("6666", toteBag(), none, find));
    });

    it("対象商品が14,000円未満だとエラー", () => {
      expectError(
        validateCoupon("6666", merge(tshirt(), jeans()), none, find),
        "14,000"
      );
    });

    it("対象商品が14,000円以上なら適用できる", () => {
      expectOk(validateCoupon("6666", merge(tshirt(), jeans(), sneakers()), none, find));
    });
  });

  describe("7777: ランチタイム限定 決済手数料無料", () => {
    it("ランチタイム外はエラー", () => {
      expectError(validateCoupon("7777", emptyCart, none, find, midnight), "ランチタイム");
    });

    it("ランチタイム内なら適用できる", () => {
      expectOk(validateCoupon("7777", emptyCart, none, find, lunchTime));
    });

    it("重複適用はできない", () => {
      const with7777 = coupons(applied("7777", "fee_free", "ランチ手数料無料"));
      expectError(validateCoupon("7777", emptyCart, with7777, find, lunchTime));
    });
  });
});

// === calcCouponDiscount ===

describe("calcCouponDiscount", () => {
  it("クーポンなしは0", () => {
    expect(calcCouponDiscount(emptyCoupons, money(10000), money(220), find).amount).toBe(0);
  });

  it("0000: 100円引き", () => {
    expect(calcCouponDiscount(coupons(applied("0000", "fixed", "")), money(10000), money(220), find).amount).toBe(100);
  });

  it("1111: 全額無料（小計+手数料）", () => {
    expect(calcCouponDiscount(coupons(applied("1111", "free", "")), money(10000), money(220), find).amount).toBe(10220);
  });

  it("2222: 10%OFF（端数切り捨て）", () => {
    expect(calcCouponDiscount(coupons(applied("2222", "percent", "")), money(3980), money(0), find).amount).toBe(398);
  });

  it("3333: 1000円引き（複数枚）", () => {
    const c = coupons(applied("3333", "item_fixed", ""), applied("3333", "item_fixed", ""));
    expect(calcCouponDiscount(c, money(15960), money(0), find).amount).toBe(2000);
  });

  it("5555: 400円引き", () => {
    expect(calcCouponDiscount(coupons(applied("5555", "target_fixed", "")), money(5000), money(0), find).amount).toBe(400);
  });

  it("6666: 2000円引き", () => {
    expect(calcCouponDiscount(coupons(applied("6666", "target_fixed", "")), money(20000), money(0), find).amount).toBe(2000);
  });

  it("7777: 手数料分の割引", () => {
    expect(calcCouponDiscount(coupons(applied("7777", "fee_free", "")), money(10000), money(330), find).amount).toBe(330);
  });

  it("割引額は小計+手数料を超えない", () => {
    expect(calcCouponDiscount(coupons(applied("0000", "fixed", "")), money(50), money(0), find).amount).toBe(50);
  });

  it("複数クーポン併用の合算", () => {
    const c = coupons(applied("3333", "item_fixed", ""), applied("5555", "target_fixed", ""));
    expect(calcCouponDiscount(c, money(20000), money(220), find).amount).toBe(1400);
  });
});

// === grandTotal ===

describe("grandTotal", () => {
  it("小計+手数料-割引", () => {
    expect(grandTotal(money(10000), money(220), money(100), money(500)).amount).toBe(9620);
  });

  it("0未満にはならない", () => {
    expect(grandTotal(money(100), money(0), money(200), money(500)).amount).toBe(0);
  });

  it("割引なし", () => {
    expect(grandTotal(money(5000), money(330), money(0), money(0)).amount).toBe(5330);
  });
});

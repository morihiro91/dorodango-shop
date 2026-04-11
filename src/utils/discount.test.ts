import type { CartItem, AppliedCoupon } from "../domain/models";
import {
  getComboDiscount,
  getComboRecommendation,
  validateCoupon,
  getCouponDiscount,
  getGrandTotal,
} from "../domain/services";
import type { CouponValidationResult } from "../domain/services";

// --- ヘルパー ---

const makeCartItem = (id: number, price: number, quantity = 1): CartItem => ({
  product: { id, name: `商品${id}`, price, image: "", description: "" },
  quantity,
});

const tshirt = (qty = 1) => makeCartItem(1, 3980, qty);
const jeans = (qty = 1) => makeCartItem(2, 7980, qty);
const sneakers = (qty = 1) => makeCartItem(3, 12800, qty);
const toteBag = (qty = 1) => makeCartItem(4, 2480, qty);
const socks = (qty = 1) => makeCartItem(8, 1280, qty);

const applied = (code: string, type: string, label: string): AppliedCoupon =>
  ({ code, type, label } as AppliedCoupon);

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

// === getComboDiscount ===

describe("getComboDiscount", () => {
  it("空カートは0", () => {
    expect(getComboDiscount([])).toBe(0);
  });

  it("Tシャツだけでは割引なし", () => {
    expect(getComboDiscount([tshirt()])).toBe(0);
  });

  it("ジーンズだけでは割引なし", () => {
    expect(getComboDiscount([jeans()])).toBe(0);
  });

  it("Tシャツ+ジーンズで500円引き", () => {
    expect(getComboDiscount([tshirt(), jeans()])).toBe(500);
  });

  it("他の商品が混ざっていても両方あれば500円引き", () => {
    expect(getComboDiscount([tshirt(), sneakers(), jeans()])).toBe(500);
  });
});

// === getComboRecommendation ===

describe("getComboRecommendation", () => {
  it("空カートではnull", () => {
    expect(getComboRecommendation([])).toBeNull();
  });

  it("両方あるならnull", () => {
    expect(getComboRecommendation([tshirt(), jeans()])).toBeNull();
  });

  it("どちらもなければnull", () => {
    expect(getComboRecommendation([sneakers()])).toBeNull();
  });

  it("Tシャツだけ → ジーンズをおすすめ", () => {
    expect(getComboRecommendation([tshirt()])).toEqual({
      recommendProductId: 2,
      currentProductName: "プレミアムTシャツ",
    });
  });

  it("ジーンズだけ → Tシャツをおすすめ", () => {
    expect(getComboRecommendation([jeans()])).toEqual({
      recommendProductId: 1,
      currentProductName: "デニムジーンズ",
    });
  });
});

// === validateCoupon ===

describe("validateCoupon", () => {
  const empty: CartItem[] = [];
  const none: AppliedCoupon[] = [];

  it("存在しないコードはエラー", () => {
    expectError(validateCoupon("9999", empty, none), "無効");
  });

  describe("0000: 100円引き", () => {
    it("適用できる", () => {
      const coupon = expectOk(validateCoupon("0000", empty, none));
      expect(coupon.code).toBe("0000");
      expect(coupon.type).toBe("fixed");
    });

    it("重複適用できない", () => {
      expectError(
        validateCoupon("0000", empty, [applied("0000", "fixed", "100円引き")])
      );
    });
  });

  describe("併用不可グループ", () => {
    const with0000 = [applied("0000", "fixed", "100円引き")];

    it("0000適用中に1111は使えない", () => {
      expectError(validateCoupon("1111", empty, with0000), "併用");
    });

    it("0000適用中に2222は使えない", () => {
      expectError(validateCoupon("2222", empty, with0000));
    });

    it("0000と3333は併用できる（別グループ）", () => {
      expectOk(validateCoupon("3333", [jeans()], with0000));
    });
  });

  describe("3333: デニムジーンズ1000円引き", () => {
    it("ジーンズがカートにないとエラー", () => {
      expectError(validateCoupon("3333", [tshirt()], none), "デニムジーンズ");
    });

    it("ジーンズがあれば適用できる", () => {
      expectOk(validateCoupon("3333", [jeans()], none));
    });

    it("ジーンズ1個に対して2枚目は使えない", () => {
      const with3333 = [applied("3333", "item_fixed", "ジーンズ1000円引き")];
      expectError(validateCoupon("3333", [jeans(1)], with3333), "1枚まで");
    });

    it("ジーンズ2個なら2枚使える", () => {
      const with3333 = [applied("3333", "item_fixed", "ジーンズ1000円引き")];
      expectOk(validateCoupon("3333", [jeans(2)], with3333));
    });

    it("ジーンズ2個に対して3枚目は使えない", () => {
      const with3333x2 = [
        applied("3333", "item_fixed", "ジーンズ1000円引き"),
        applied("3333", "item_fixed", "ジーンズ1000円引き"),
      ];
      expectError(validateCoupon("3333", [jeans(2)], with3333x2));
    });
  });

  describe("5555: 小物2,400円以上で400円OFF", () => {
    it("対象商品がないとエラー", () => {
      expectError(validateCoupon("5555", [tshirt()], none), "対象商品");
    });

    it("対象商品が2,400円未満だとエラー", () => {
      expectError(validateCoupon("5555", [socks()], none), "2,400");
    });

    it("対象商品が2,400円以上なら適用できる", () => {
      expectOk(validateCoupon("5555", [toteBag()], none));
    });

    it("重複適用はできない", () => {
      const with5555 = [applied("5555", "target_fixed", "小物400円OFF")];
      expectError(validateCoupon("5555", [toteBag()], with5555));
    });
  });

  describe("6666: ウェア14,000円以上で2,000円OFF", () => {
    it("対象商品がないとエラー", () => {
      expectError(validateCoupon("6666", [toteBag()], none));
    });

    it("対象商品が14,000円未満だとエラー", () => {
      expectError(
        validateCoupon("6666", [tshirt(), jeans()], none),
        "14,000"
      );
    });

    it("対象商品が14,000円以上なら適用できる", () => {
      expectOk(validateCoupon("6666", [tshirt(), jeans(), sneakers()], none));
    });
  });

  describe("7777: ランチタイム限定 決済手数料無料", () => {
    it("ランチタイム外はエラー", () => {
      expectError(validateCoupon("7777", empty, none, midnight), "ランチタイム");
    });

    it("ランチタイム内なら適用できる", () => {
      expectOk(validateCoupon("7777", empty, none, lunchTime));
    });

    it("重複適用はできない", () => {
      const with7777 = [applied("7777", "fee_free", "ランチ手数料無料")];
      expectError(validateCoupon("7777", empty, with7777, lunchTime));
    });
  });
});

// === getCouponDiscount ===

describe("getCouponDiscount", () => {
  it("クーポンなしは0", () => {
    expect(getCouponDiscount([], 10000, 220)).toBe(0);
  });

  it("0000: 100円引き", () => {
    expect(getCouponDiscount([applied("0000", "fixed", "")], 10000, 220)).toBe(100);
  });

  it("1111: 全額無料（小計+手数料）", () => {
    expect(getCouponDiscount([applied("1111", "free", "")], 10000, 220)).toBe(10220);
  });

  it("2222: 10%OFF（端数切り捨て）", () => {
    expect(getCouponDiscount([applied("2222", "percent", "")], 3980, 0)).toBe(398);
  });

  it("3333: 1000円引き（複数枚）", () => {
    const coupons = [
      applied("3333", "item_fixed", ""),
      applied("3333", "item_fixed", ""),
    ];
    expect(getCouponDiscount(coupons, 15960, 0)).toBe(2000);
  });

  it("5555: 400円引き", () => {
    expect(getCouponDiscount([applied("5555", "target_fixed", "")], 5000, 0)).toBe(400);
  });

  it("6666: 2000円引き", () => {
    expect(getCouponDiscount([applied("6666", "target_fixed", "")], 20000, 0)).toBe(2000);
  });

  it("7777: 手数料分の割引", () => {
    expect(getCouponDiscount([applied("7777", "fee_free", "")], 10000, 330)).toBe(330);
  });

  it("割引額は小計+手数料を超えない", () => {
    expect(getCouponDiscount([applied("0000", "fixed", "")], 50, 0)).toBe(50);
  });

  it("複数クーポン併用の合算", () => {
    const coupons = [
      applied("3333", "item_fixed", ""),
      applied("5555", "target_fixed", ""),
    ];
    expect(getCouponDiscount(coupons, 20000, 220)).toBe(1400);
  });
});

// === getGrandTotal ===

describe("getGrandTotal", () => {
  it("小計+手数料-割引", () => {
    expect(getGrandTotal(10000, 220, 100, 500)).toBe(9620);
  });

  it("0未満にはならない", () => {
    expect(getGrandTotal(100, 0, 200, 500)).toBe(0);
  });

  it("割引なし", () => {
    expect(getGrandTotal(5000, 330, 0, 0)).toBe(5330);
  });
});

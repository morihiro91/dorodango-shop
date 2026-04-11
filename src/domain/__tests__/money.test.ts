import { money, ZERO, add, subtract, multiply, percentOf, min, isPositive, format } from "../money";

describe("Money", () => {
  it("負の金額は0になる", () => {
    expect(money(-100).amount).toBe(0);
  });

  it("小数は切り捨て", () => {
    expect(money(99.9).amount).toBe(99);
  });

  it("加算", () => {
    expect(add(money(100), money(200)).amount).toBe(300);
  });

  it("減算（結果が負なら0）", () => {
    expect(subtract(money(100), money(300)).amount).toBe(0);
  });

  it("乗算", () => {
    expect(multiply(money(3980), 2).amount).toBe(7960);
  });

  it("パーセント計算（切り捨て）", () => {
    expect(percentOf(money(3980), 0.1).amount).toBe(398);
  });

  it("min", () => {
    expect(min(money(100), money(50)).amount).toBe(50);
    expect(min(money(50), money(100)).amount).toBe(50);
  });

  it("isPositive", () => {
    expect(isPositive(money(1))).toBe(true);
    expect(isPositive(ZERO)).toBe(false);
  });

  it("format", () => {
    expect(format(money(12800))).toBe("¥12,800");
    expect(format(ZERO)).toBe("¥0");
  });
});

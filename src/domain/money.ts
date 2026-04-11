// 値オブジェクト: 金額
// 金額は常に0以上の整数。業務上の制約をここに閉じ込める。

export type Money = { readonly amount: number };

export const money = (amount: number): Money => ({
  amount: Math.max(0, Math.floor(amount)),
});

export const ZERO: Money = money(0);

export const add = (a: Money, b: Money): Money => money(a.amount + b.amount);

export const subtract = (a: Money, b: Money): Money => money(a.amount - b.amount);

export const multiply = (m: Money, n: number): Money => money(m.amount * n);

export const percentOf = (m: Money, rate: number): Money =>
  money(Math.floor(m.amount * rate));

export const min = (a: Money, b: Money): Money =>
  a.amount <= b.amount ? a : b;

export const isPositive = (m: Money): boolean => m.amount > 0;

export const format = (m: Money): string => `¥${m.amount.toLocaleString()}`;

// 値オブジェクト: 数量
// 数量は1以上99以下。業務上の制約をここに閉じ込める。

export type Quantity = { readonly value: number };

export const MAX = 99;
export const MIN = 1;

export const quantity = (value: number): Quantity => ({
  value: Math.max(MIN, Math.min(MAX, Math.floor(value))),
});

export const increment = (q: Quantity): Quantity | null =>
  q.value >= MAX ? null : quantity(q.value + 1);

export const decrement = (q: Quantity): Quantity | null =>
  q.value <= MIN ? null : quantity(q.value - 1);

export const canIncrement = (q: Quantity): boolean => q.value < MAX;

export const canDecrement = (q: Quantity): boolean => q.value > MIN;

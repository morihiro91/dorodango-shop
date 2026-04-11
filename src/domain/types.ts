// 振る舞いを持たない単純なデータ型

export type Product = {
  id: number;
  name: string;
  price: number;
  image: string;
  description: string;
};

export type PaymentMethod = {
  id: string;
  name: string;
  description: string;
  icon: string;
  fee: number;
};

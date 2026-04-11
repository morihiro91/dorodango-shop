import type { Product } from "../domain/types";

export type { Product } from "../domain/types";

const products: Product[] = [
  {
    id: 1,
    name: "プレミアムTシャツ",
    price: 3980,
    image: "https://placehold.co/300x300?text=T-shirt",
    description: "肌触りの良いコットン100%のTシャツです。普段使いにぴったり。",
  },
  {
    id: 2,
    name: "デニムジーンズ",
    price: 7980,
    image: "https://placehold.co/300x300?text=Jeans",
    description: "ストレッチ素材で動きやすいデニムジーンズです。",
  },
  {
    id: 3,
    name: "レザースニーカー",
    price: 12800,
    image: "https://placehold.co/300x300?text=Sneakers",
    description: "本革を使用した高品質スニーカー。長時間歩いても疲れにくい。",
  },
  {
    id: 4,
    name: "キャンバストートバッグ",
    price: 2480,
    image: "https://placehold.co/300x300?text=Bag",
    description: "大容量のトートバッグ。買い物にも通勤にも使えます。",
  },
  {
    id: 5,
    name: "ウールニットセーター",
    price: 6980,
    image: "https://placehold.co/300x300?text=Sweater",
    description: "暖かいウール素材のニットセーター。冬の定番アイテム。",
  },
  {
    id: 6,
    name: "ナイロンキャップ",
    price: 1980,
    image: "https://placehold.co/300x300?text=Cap",
    description: "軽量で通気性の良いキャップ。アウトドアにおすすめ。",
  },
  {
    id: 7,
    name: "シルクネクタイ",
    price: 4980,
    image: "https://placehold.co/300x300?text=Tie",
    description: "上質なシルク素材のネクタイ。ビジネスシーンに最適。",
  },
  {
    id: 8,
    name: "コットンソックス（3足セット）",
    price: 1280,
    image: "https://placehold.co/300x300?text=Socks",
    description: "吸湿性に優れたコットンソックスの3足セット。",
  },
];

export default products;

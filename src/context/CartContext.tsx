// ====================================
// カートのコンテキスト
// アプリ全体でカートの状態を共有するために使う
// React の Context API を使って実装する
// ====================================

import React, { createContext, useState, useContext } from "react";
import { Product } from "../data/products";

// カートに入っている商品の型定義
// 商品情報に加えて、数量（quantity）を持つ
export type CartItem = {
  // 商品の情報
  product: Product;
  // カートに入っている数量
  quantity: number;
};

// コンテキストの型定義
// カートの操作に必要な関数を全部定義する
type CartContextType = {
  // カートに入っている商品の一覧
  cartItems: CartItem[];
  // カートに商品を追加する関数
  addToCart: (product: Product) => void;
  // カートから商品を削除する関数
  removeFromCart: (productId: number) => void;
  // カートの中の商品の数量を変更する関数
  updateQuantity: (productId: number, quantity: number) => void;
  // カートの中身を全部空にする関数
  clearCart: () => void;
  // カートの合計金額を取得する関数
  getTotalPrice: () => number;
  // カートに入っている商品の合計個数を取得する関数
  getTotalCount: () => number;
};

// コンテキストを作成する
// 初期値はundefinedにしておく（プロバイダーの外で使われた場合のフォールバック用）
const CartContext = createContext<CartContextType | undefined>(undefined);

// カートのプロバイダーコンポーネント
// このコンポーネントでアプリ全体をラップして使う
export const CartProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  // カートの中身を管理するstate
  // 初期値は空の配列（カートは空の状態からスタート）
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  // カートに商品を追加する関数
  // すでにカートに入っている商品の場合は数量を1増やす
  // まだカートに入っていない商品の場合は新しく追加する
  const addToCart = (product: Product) => {
    // まず、すでにカートに入っているかどうかチェックする
    const existingItem = cartItems.find(
      (item) => item.product.id === product.id
    );

    if (existingItem) {
      // すでにカートに入っている場合
      // 数量を1増やす
      const updatedItems = cartItems.map((item) => {
        if (item.product.id === product.id) {
          // 該当する商品の数量を1増やす
          return { ...item, quantity: item.quantity + 1 };
        } else {
          // 該当しない商品はそのまま返す
          return item;
        }
      });
      setCartItems(updatedItems);
    } else {
      // まだカートに入っていない場合
      // 新しいアイテムとして追加する（数量は1）
      const newItem: CartItem = {
        product: product,
        quantity: 1,
      };
      setCartItems([...cartItems, newItem]);
    }
  };

  // カートから商品を削除する関数
  const removeFromCart = (productId: number) => {
    // 指定されたIDの商品をフィルタリングして除外する
    const updatedItems = cartItems.filter((item) => {
      // 商品IDが一致しないものだけ残す
      return item.product.id !== productId;
    });
    setCartItems(updatedItems);
  };

  // カートの中の商品の数量を変更する関数
  const updateQuantity = (productId: number, quantity: number) => {
    // 数量が0以下の場合はカートから削除する（フォールバック）
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }

    // 数量を更新する
    const updatedItems = cartItems.map((item) => {
      if (item.product.id === productId) {
        // 該当する商品の数量を更新する
        return { ...item, quantity: quantity };
      } else {
        // 該当しない商品はそのまま返す
        return item;
      }
    });
    setCartItems(updatedItems);
  };

  // カートの中身を全部空にする関数
  const clearCart = () => {
    // 空の配列をセットする
    setCartItems([]);
  };

  // カートの合計金額を取得する関数
  const getTotalPrice = () => {
    // カートが空の場合は0を返す（フォールバック）
    if (!cartItems || cartItems.length === 0) {
      return 0;
    }

    // 各商品の価格 × 数量を合計する
    let total = 0;
    for (let i = 0; i < cartItems.length; i++) {
      const item = cartItems[i];
      // 念のためnullチェック（フォールバック）
      if (item && item.product && item.product.price) {
        total = total + item.product.price * item.quantity;
      }
    }
    return total;
  };

  // カートに入っている商品の合計個数を取得する関数
  const getTotalCount = () => {
    // カートが空の場合は0を返す（フォールバック）
    if (!cartItems || cartItems.length === 0) {
      return 0;
    }

    // 各商品の数量を合計する
    let count = 0;
    for (let i = 0; i < cartItems.length; i++) {
      const item = cartItems[i];
      // 念のためnullチェック（フォールバック）
      if (item && item.quantity) {
        count = count + item.quantity;
      }
    }
    return count;
  };

  // コンテキストの値をまとめる
  const value: CartContextType = {
    cartItems: cartItems,
    addToCart: addToCart,
    removeFromCart: removeFromCart,
    updateQuantity: updateQuantity,
    clearCart: clearCart,
    getTotalPrice: getTotalPrice,
    getTotalCount: getTotalCount,
  };

  // プロバイダーで子コンポーネントをラップして返す
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

// カートのコンテキストを使うためのカスタムフック
// コンポーネントからはこのフックを使ってカートにアクセスする
export const useCart = (): CartContextType => {
  // コンテキストの値を取得する
  const context = useContext(CartContext);

  // コンテキストがundefinedの場合はエラーを出す（フォールバック）
  // CartProviderの外で使われた場合にここに来る
  if (context === undefined) {
    throw new Error("useCartはCartProviderの中で使ってください");
  }

  return context;
};

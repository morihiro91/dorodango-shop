// ====================================
// アプリケーションのエントリーポイント
// ReactのルートコンポーネントをDOMにマウントする
// ====================================

import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "./index.css";
import App from "./App";
import { CartProvider } from "./context/CartContext";
import reportWebVitals from "./reportWebVitals";

// ルートのDOM要素を取得する
const rootElement = document.getElementById("root");

// ルート要素が見つからない場合のフォールバック
if (!rootElement) {
  throw new Error("ルート要素が見つかりませんでした");
}

// Reactのルートを作成する
const root = ReactDOM.createRoot(rootElement as HTMLElement);

// アプリケーションをレンダリングする
// BrowserRouterでルーティングを有効にする
// CartProviderでカートの状態をアプリ全体で共有する
root.render(
  <React.StrictMode>
    <BrowserRouter>
      <CartProvider>
        <App />
      </CartProvider>
    </BrowserRouter>
  </React.StrictMode>
);

// パフォーマンス計測用（必要に応じて使う）
reportWebVitals();

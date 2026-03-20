// ====================================
// アプリケーションのメインコンポーネント
// ルーティングの設定を行う
// ====================================

import React from "react";
import { Routes, Route } from "react-router-dom";
import ProductList from "./pages/ProductList";
import Cart from "./pages/Cart";
import Shipping from "./pages/Shipping";
import Payment from "./pages/Payment";
import ProductDetail from "./pages/ProductDetail";
import OrderDetail from "./pages/OrderDetail";

// Appコンポーネント
// 各ページへのルーティングを定義する
function App() {
  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "#f5f5f5",
        fontFamily: "sans-serif",
      }}
    >
      {/* ルーティングの設定 */}
      <Routes>
        {/* 商品一覧ページ（トップページ） */}
        <Route path="/" element={<ProductList />} />

        {/* 商品明細ページ */}
        <Route path="/product/:id" element={<ProductDetail />} />

        {/* カートページ */}
        <Route path="/cart" element={<Cart />} />

        {/* お届け先入力ページ */}
        <Route path="/shipping" element={<Shipping />} />

        {/* 決済方法選択ページ */}
        <Route path="/payment" element={<Payment />} />

        {/* 注文明細ページ（決済完了後に表示する） */}
        <Route path="/order-detail" element={<OrderDetail />} />

        {/* 上のどれにも一致しない場合はトップページを表示する（フォールバック） */}
        <Route path="*" element={<ProductList />} />
      </Routes>
    </div>
  );
}

// コンポーネントをエクスポートする
export default App;

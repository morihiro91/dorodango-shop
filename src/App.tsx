// ====================================
// アプリケーションのメインコンポーネント
// ナビゲーションバーとルーティングの設定を行う
// ====================================

import React from "react";
import { Routes, Route, useNavigate } from "react-router-dom";
import ProductList from "./pages/ProductList";
import Cart from "./pages/Cart";
import Shipping from "./pages/Shipping";
import Payment from "./pages/Payment";
import ProductDetail from "./pages/ProductDetail";
import OrderDetail from "./pages/OrderDetail";
import { useCart } from "./context/CartContext";
import "./App.css";

// ナビゲーションバーコンポーネント
// 全ページの上部に表示されるヘッダー
const Navbar: React.FC = () => {
  // ページ遷移用のフック
  const navigate = useNavigate();

  // カートの情報を取得する
  const { getTotalCount } = useCart();

  // トップページに戻るハンドラー
  const handleGoToTop = () => {
    navigate("/");
  };

  // カートページに遷移するハンドラー
  const handleGoToCart = () => {
    navigate("/cart");
  };

  return (
    <nav className="navbar">
      {/* ロゴ部分（クリックでトップに戻る） */}
      <div className="navbar-logo" onClick={handleGoToTop}>
        <span>dorodango</span>
      </div>

      {/* 右側のアクションボタン群 */}
      <div className="navbar-actions">
        {/* カートボタン */}
        <button
          className="navbar-btn navbar-btn-cart"
          onClick={handleGoToCart}
        >
          カート
          {(() => {
            const count = getTotalCount();
            return count > 0 ? (
              <span className="cart-badge">
                {count}
              </span>
            ) : null;
          })()}
        </button>
      </div>
    </nav>
  );
};

// Appコンポーネント
// 各ページへのルーティングを定義する
function App() {
  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "var(--color-bg)",
      }}
    >
      {/* ナビゲーションバー（全ページ共通） */}
      <Navbar />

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

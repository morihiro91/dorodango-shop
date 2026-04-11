import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import products from "../data/products";
import { useCart } from "../context/CartContext";
import { useViewerCounts } from "../application/hooks/useViewerCounts";
import { useProductSearch } from "../application/hooks/useProductSearch";
import comboDeals from "../data/comboDeals";
import { findComboRecommendation } from "../domain/discount";
import CouponPopup from "../components/CouponPopup";
import ViewerBadge from "../components/ViewerBadge";

const ProductList: React.FC = () => {
  const { addToCart, cartItems } = useCart();
  const navigate = useNavigate();
  const viewerCounts = useViewerCounts(products);
  const { searchKeyword, setSearchKeyword, filteredProducts, clearSearch } = useProductSearch(products);
  const [showCouponPopup, setShowCouponPopup] = useState(false);

  const handleAddToCart = (productId: number) => {
    const product = products.find((p) => p.id === productId);
    if (!product) return;

    addToCart(product);

    const updatedCart = [...cartItems, { product, quantity: 1 }];
    const recommendation = findComboRecommendation(updatedCart, comboDeals);
    const comboMessage =
      recommendation && recommendation.recommendProductId !== productId
        ? `\n\n💡 ${products.find((p) => p.id === recommendation.recommendProductId)?.name}も一緒に購入するとセット割引で500円引き！`
        : "";

    alert(product.name + " をカートに追加しました！" + comboMessage);
  };

  return (
    <div style={{ padding: "20px", maxWidth: "1200px", margin: "0 auto" }}>
      <div
        className="page-header"
        style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}
      >
        <h1>商品一覧</h1>
        <button
          onClick={() => setShowCouponPopup(true)}
          className="navbar-btn navbar-btn-coupon"
        >
          🎫 クーポン一覧
        </button>
      </div>

      {/* 検索バー */}
      <div
        style={{
          marginBottom: "20px",
          display: "flex",
          alignItems: "center",
          gap: "10px",
          boxShadow: "var(--shadow-md)",
          borderRadius: "var(--radius-md)",
          padding: "4px",
          backgroundColor: "var(--color-bg-card)",
        }}
      >
        <div style={{ flex: 1, position: "relative" }}>
          <input
            type="text"
            value={searchKeyword}
            onChange={(e) => setSearchKeyword(e.target.value)}
            placeholder="商品名や説明文で検索..."
            className="input-field"
            style={{
              paddingRight: searchKeyword ? "40px" : "16px",
              border: "none",
              boxShadow: "none",
            }}
          />
          {searchKeyword && (
            <button
              onClick={clearSearch}
              style={{
                position: "absolute",
                right: "10px",
                top: "50%",
                transform: "translateY(-50%)",
                background: "none",
                border: "none",
                fontSize: "18px",
                cursor: "pointer",
                color: "var(--color-text-muted)",
                padding: "5px",
              }}
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {searchKeyword.trim() && (
        <p style={{ marginBottom: "15px", color: "var(--color-text-secondary)" }}>
          「{searchKeyword}」の検索結果: {filteredProducts.length}件
        </p>
      )}

      {/* 商品グリッド */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
          gap: "20px",
        }}
      >
        {filteredProducts.length > 0 ? (
          filteredProducts.map((product) => (
            <div key={product.id} className="card" style={{ padding: "15px", overflow: "hidden" }}>
              <ViewerBadge count={viewerCounts[product.id] || 0} />

              <img
                src={product.image}
                alt={product.name}
                onClick={() => navigate(`/product/${product.id}`)}
                style={{
                  width: "100%",
                  height: "200px",
                  objectFit: "cover",
                  borderRadius: "var(--radius-md)",
                  cursor: "pointer",
                }}
              />

              <h3
                onClick={() => navigate(`/product/${product.id}`)}
                style={{
                  marginTop: "10px",
                  marginBottom: "5px",
                  cursor: "pointer",
                  color: "var(--color-primary)",
                  transition: "color var(--transition-fast)",
                }}
              >
                {product.name}
              </h3>

              <p style={{ color: "var(--color-text-secondary)", fontSize: "14px", minHeight: "40px" }}>
                {product.description}
              </p>

              <p style={{ fontSize: "20px", fontWeight: "bold", color: "var(--color-primary)" }}>
                ¥{product.price.toLocaleString()}
              </p>

              <button
                onClick={() => handleAddToCart(product.id)}
                className="btn-success"
                style={{ width: "100%" }}
              >
                カートに追加
              </button>
            </div>
          ))
        ) : searchKeyword.trim() ? (
          <p style={{ gridColumn: "1 / -1", color: "var(--color-text-muted)", textAlign: "center" }}>
            該当する商品が見つかりませんでした。別のキーワードでお試しください。
          </p>
        ) : (
          <p>商品がありません。</p>
        )}
      </div>

      {showCouponPopup && <CouponPopup onClose={() => setShowCouponPopup(false)} />}
    </div>
  );
};

export default ProductList;

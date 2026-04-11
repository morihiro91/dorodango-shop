import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import * as M from "../domain/money";
import * as Q from "../domain/quantity";
import { quantity } from "../domain/quantity";
import { useCart } from "../context/CartContext";
import { useProducts } from "../application/hooks/useProducts";

const ProductDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addToCart, totalCount } = useCart();
  const { findById } = useProducts();
  const [qty, setQty] = useState(quantity(1));

  const productId = id ? parseInt(id, 10) || 0 : 0;
  const product = findById(productId);

  if (!product) {
    return (
      <div style={{ padding: "20px", maxWidth: "900px", margin: "0 auto" }}>
        <div className="card" style={{ textAlign: "center", padding: "60px 20px" }}>
          <div style={{ fontSize: "60px", marginBottom: "20px" }}>😢</div>
          <h2 style={{ color: "var(--color-text-muted)" }}>商品が見つかりませんでした</h2>
          <p style={{ color: "var(--color-text-muted)" }}>
            指定された商品は存在しないか、削除された可能性があります。
          </p>
          <button onClick={() => navigate("/")} className="btn-primary" style={{ marginTop: "20px" }}>
            商品一覧へ戻る
          </button>
        </div>
      </div>
    );
  }

  const handleAddToCart = () => {
    for (let i = 0; i < qty.value; i++) {
      addToCart(product);
    }
    alert(`${product.name} を${qty.value}個カートに追加しました！`);
  };

  return (
    <div style={{ padding: "20px", maxWidth: "900px", margin: "0 auto" }}>
      <div
        className="page-header"
        style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}
      >
        <h1>商品詳細</h1>
        <button onClick={() => navigate("/cart")} className="navbar-btn navbar-btn-cart">
          🛒 カートを見る（{totalCount}点）
        </button>
      </div>

      <div
        className="card"
        style={{ display: "flex", gap: "30px", padding: "30px", flexWrap: "wrap" }}
      >
        {/* 商品画像 */}
        <div style={{ flex: "1 1 300px", minWidth: "250px" }}>
          <img
            src={product.image}
            alt={product.name}
            style={{
              width: "100%",
              maxWidth: "400px",
              height: "auto",
              borderRadius: "var(--radius-md)",
              border: "1px solid var(--color-border-light)",
            }}
          />
        </div>

        {/* 商品情報 */}
        <div style={{ flex: "1 1 300px", minWidth: "250px" }}>
          <h2 style={{ marginTop: 0, marginBottom: "15px", fontSize: "24px" }}>
            {product.name}
          </h2>

          <p style={{ fontSize: "28px", fontWeight: "bold", color: "var(--color-primary)", marginBottom: "5px" }}>
            {M.format(product.price)}
          </p>
          <p style={{ fontSize: "13px", color: "var(--color-text-muted)", marginTop: "0", marginBottom: "20px" }}>
            （税込）
          </p>

          <hr style={{ border: "none", borderTop: "1px solid var(--color-border-light)", marginBottom: "20px" }} />

          <div style={{ marginBottom: "25px" }}>
            <h3 style={{ marginBottom: "10px", fontSize: "16px" }}>商品説明</h3>
            <p style={{ color: "var(--color-text-secondary)", fontSize: "15px", lineHeight: "1.8" }}>
              {product.description}
            </p>
          </div>

          <hr style={{ border: "none", borderTop: "1px solid var(--color-border-light)", marginBottom: "20px" }} />

          <div style={{ marginBottom: "20px" }}>
            <span style={{ color: "var(--color-text-muted)", fontSize: "13px" }}>
              商品コード: {product.id}
            </span>
          </div>

          {/* 数量選択 */}
          <div style={{ marginBottom: "20px" }}>
            <label className="form-label">数量</label>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <button
                onClick={() => { const next = Q.decrement(qty); if (next) setQty(next); }}
                style={{
                  width: "40px",
                  height: "40px",
                  fontSize: "20px",
                  cursor: !Q.canDecrement(qty) ? "not-allowed" : "pointer",
                  border: "none",
                  borderRadius: "var(--radius-md)",
                  backgroundColor: "var(--color-primary-bg)",
                  color: !Q.canDecrement(qty) ? "var(--color-text-muted)" : "var(--color-primary)",
                  fontWeight: "bold",
                }}
              >
                -
              </button>
              <span style={{ fontSize: "20px", minWidth: "40px", textAlign: "center", fontWeight: "bold" }}>
                {qty.value}
              </span>
              <button
                onClick={() => { const next = Q.increment(qty); if (next) setQty(next); }}
                style={{
                  width: "40px",
                  height: "40px",
                  fontSize: "20px",
                  cursor: "pointer",
                  border: "none",
                  borderRadius: "var(--radius-md)",
                  backgroundColor: "var(--color-primary-bg)",
                  color: "var(--color-primary)",
                  fontWeight: "bold",
                }}
              >
                +
              </button>
            </div>
          </div>

          {/* 小計 */}
          <div
            style={{
              padding: "12px 15px",
              backgroundColor: "var(--color-bg-elevated)",
              borderRadius: "var(--radius-md)",
              marginBottom: "20px",
            }}
          >
            <span style={{ fontSize: "14px", color: "var(--color-text-secondary)" }}>小計: </span>
            <span style={{ fontSize: "20px", fontWeight: "bold" }}>
              {M.format(M.multiply(product.price, qty.value))}
            </span>
          </div>

          <button onClick={handleAddToCart} className="btn-success" style={{ width: "100%" }}>
            🛒 カートに追加する
          </button>
        </div>
      </div>

      <div style={{ marginTop: "30px" }}>
        <button onClick={() => navigate("/")} className="btn-secondary">
          ← 商品一覧へ戻る
        </button>
      </div>
    </div>
  );
};

export default ProductDetail;

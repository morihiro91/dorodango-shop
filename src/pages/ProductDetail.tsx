// ====================================
// 商品明細ページ
// 商品の詳しい情報を表示する
// カートに追加する機能もつける
// ====================================

import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import products from "../data/products";
import { useCart } from "../context/CartContext";

// 商品明細ページのコンポーネント
const ProductDetail: React.FC = () => {
  // URLのパラメータから商品IDを取得する
  const { id } = useParams<{ id: string }>();

  // ページ遷移用のフック
  const navigate = useNavigate();

  // カートの操作用フック
  const { addToCart, getTotalCount } = useCart();

  // 数量を管理するstate
  // 初期値は1個
  const [quantity, setQuantity] = useState<number>(1);

  // URLのパラメータから商品IDを数値に変換する
  // 念のためパースに失敗した場合は0にする（フォールバック）
  let productId = 0;
  if (id !== undefined && id !== null && id !== "") {
    // parseIntで数値に変換する
    const parsed = parseInt(id, 10);
    // NaNチェック（フォールバック）
    if (!isNaN(parsed)) {
      productId = parsed;
    }
  }

  // 商品データから該当する商品を探す
  const product = products.find((p) => p.id === productId);

  // 商品が見つからない場合のフォールバック表示
  if (!product) {
    return (
      <div style={{ padding: "20px", maxWidth: "900px", margin: "0 auto" }}>
        <div
          style={{
            textAlign: "center",
            padding: "60px 20px",
            backgroundColor: "#fff",
            borderRadius: "8px",
            border: "1px solid #ddd",
          }}
        >
          {/* エラーメッセージ */}
          <div style={{ fontSize: "60px", marginBottom: "20px" }}>😢</div>
          <h2 style={{ color: "#999" }}>商品が見つかりませんでした</h2>
          <p style={{ color: "#999" }}>
            指定された商品は存在しないか、削除された可能性があります。
          </p>

          {/* 商品一覧に戻るボタン */}
          <button
            onClick={() => navigate("/")}
            style={{
              marginTop: "20px",
              padding: "12px 30px",
              backgroundColor: "#3498db",
              color: "white",
              border: "none",
              borderRadius: "5px",
              cursor: "pointer",
              fontSize: "16px",
            }}
          >
            商品一覧へ戻る
          </button>
        </div>
      </div>
    );
  }

  // 数量を増やすハンドラー
  const handleIncreaseQuantity = () => {
    // 数量が99を超えないようにする（フォールバック）
    if (quantity >= 99) {
      alert("数量は99個までです。");
      return;
    }
    setQuantity(quantity + 1);
  };

  // 数量を減らすハンドラー
  const handleDecreaseQuantity = () => {
    // 数量が1より小さくならないようにする（フォールバック）
    if (quantity <= 1) {
      return;
    }
    setQuantity(quantity - 1);
  };

  // カートに商品を追加するハンドラー
  const handleAddToCart = () => {
    // 念のため商品が存在するかチェック（フォールバック）
    if (!product) {
      console.log("商品が見つかりませんでした");
      return;
    }

    // 指定された数量分だけカートに追加する
    // addToCartは1個ずつ追加する仕様なので、ループで呼ぶ
    for (let i = 0; i < quantity; i++) {
      addToCart(product);
    }

    // 追加できたことをアラートで知らせる
    alert(product.name + " を" + quantity + "個カートに追加しました！");
  };

  // 商品一覧に戻るハンドラー
  const handleBackToProducts = () => {
    navigate("/");
  };

  // カートページに遷移するハンドラー
  const handleGoToCart = () => {
    navigate("/cart");
  };

  return (
    <div style={{ padding: "20px", maxWidth: "900px", margin: "0 auto" }}>
      {/* ページのヘッダー部分 */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "30px",
          borderBottom: "2px solid #333",
          paddingBottom: "15px",
        }}
      >
        <h1 style={{ margin: 0 }}>商品詳細</h1>

        {/* カートへのリンクボタン */}
        <button
          onClick={handleGoToCart}
          style={{
            padding: "10px 20px",
            backgroundColor: "#ff6600",
            color: "white",
            border: "none",
            borderRadius: "5px",
            cursor: "pointer",
            fontSize: "16px",
          }}
        >
          🛒 カートを見る（{getTotalCount()}点）
        </button>
      </div>

      {/* 商品の詳細情報 */}
      <div
        style={{
          display: "flex",
          gap: "30px",
          backgroundColor: "#fff",
          borderRadius: "8px",
          border: "1px solid #ddd",
          padding: "30px",
          boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
          flexWrap: "wrap",
        }}
      >
        {/* 左側：商品画像 */}
        <div style={{ flex: "1 1 300px", minWidth: "250px" }}>
          <img
            src={product.image || "https://placehold.co/400x400?text=No+Image"}
            alt={product.name || "商品画像"}
            style={{
              width: "100%",
              maxWidth: "400px",
              height: "auto",
              borderRadius: "8px",
              border: "1px solid #eee",
            }}
          />
        </div>

        {/* 右側：商品情報 */}
        <div style={{ flex: "1 1 300px", minWidth: "250px" }}>
          {/* 商品名 */}
          <h2 style={{ marginTop: 0, marginBottom: "15px", fontSize: "24px" }}>
            {product.name || "名称未設定"}
          </h2>

          {/* 価格表示 */}
          <p
            style={{
              fontSize: "28px",
              fontWeight: "bold",
              color: "#e74c3c",
              marginBottom: "5px",
            }}
          >
            ¥{product.price !== undefined && product.price !== null
              ? product.price.toLocaleString()
              : "---"}
          </p>

          {/* 税込表示 */}
          <p
            style={{
              fontSize: "13px",
              color: "#999",
              marginTop: "0",
              marginBottom: "20px",
            }}
          >
            （税込）
          </p>

          {/* 区切り線 */}
          <hr style={{ border: "none", borderTop: "1px solid #eee", marginBottom: "20px" }} />

          {/* 商品説明 */}
          <div style={{ marginBottom: "25px" }}>
            <h3 style={{ marginBottom: "10px", fontSize: "16px", color: "#333" }}>
              商品説明
            </h3>
            <p style={{ color: "#666", fontSize: "15px", lineHeight: "1.8" }}>
              {product.description || "説明はありません"}
            </p>
          </div>

          {/* 区切り線 */}
          <hr style={{ border: "none", borderTop: "1px solid #eee", marginBottom: "20px" }} />

          {/* 商品ID表示 */}
          <div style={{ marginBottom: "20px" }}>
            <span style={{ color: "#999", fontSize: "13px" }}>
              商品コード: {product.id || "---"}
            </span>
          </div>

          {/* 数量選択 */}
          <div style={{ marginBottom: "20px" }}>
            <label
              style={{
                display: "block",
                marginBottom: "8px",
                fontWeight: "bold",
                fontSize: "15px",
              }}
            >
              数量
            </label>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              {/* マイナスボタン */}
              <button
                onClick={handleDecreaseQuantity}
                style={{
                  width: "40px",
                  height: "40px",
                  fontSize: "20px",
                  cursor: quantity <= 1 ? "not-allowed" : "pointer",
                  border: "1px solid #ccc",
                  borderRadius: "4px",
                  backgroundColor: quantity <= 1 ? "#f0f0f0" : "#f5f5f5",
                  color: quantity <= 1 ? "#ccc" : "#333",
                }}
              >
                -
              </button>

              {/* 現在の数量 */}
              <span
                style={{
                  fontSize: "20px",
                  minWidth: "40px",
                  textAlign: "center",
                  fontWeight: "bold",
                }}
              >
                {quantity}
              </span>

              {/* プラスボタン */}
              <button
                onClick={handleIncreaseQuantity}
                style={{
                  width: "40px",
                  height: "40px",
                  fontSize: "20px",
                  cursor: "pointer",
                  border: "1px solid #ccc",
                  borderRadius: "4px",
                  backgroundColor: "#f5f5f5",
                }}
              >
                +
              </button>
            </div>
          </div>

          {/* 小計表示 */}
          <div
            style={{
              padding: "12px 15px",
              backgroundColor: "#f9f9f9",
              borderRadius: "6px",
              marginBottom: "20px",
            }}
          >
            <span style={{ fontSize: "14px", color: "#666" }}>小計: </span>
            <span style={{ fontSize: "20px", fontWeight: "bold", color: "#333" }}>
              ¥{product.price !== undefined && product.price !== null
                ? (product.price * quantity).toLocaleString()
                : "---"}
            </span>
          </div>

          {/* カートに追加ボタン */}
          <button
            onClick={handleAddToCart}
            style={{
              width: "100%",
              padding: "15px",
              backgroundColor: "#2ecc71",
              color: "white",
              border: "none",
              borderRadius: "5px",
              cursor: "pointer",
              fontSize: "18px",
              fontWeight: "bold",
              marginBottom: "10px",
            }}
          >
            🛒 カートに追加する
          </button>
        </div>
      </div>

      {/* 商品一覧に戻るボタン */}
      <div style={{ marginTop: "30px" }}>
        <button
          onClick={handleBackToProducts}
          style={{
            padding: "12px 30px",
            backgroundColor: "#95a5a6",
            color: "white",
            border: "none",
            borderRadius: "5px",
            cursor: "pointer",
            fontSize: "16px",
          }}
        >
          ← 商品一覧へ戻る
        </button>
      </div>
    </div>
  );
};

// コンポーネントをエクスポートする
export default ProductDetail;

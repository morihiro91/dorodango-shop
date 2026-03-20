// ====================================
// 商品一覧ページ
// すべての商品を表示して、カートに追加できるようにする
// ====================================

import React from "react";
import { useNavigate } from "react-router-dom";
import products from "../data/products";
import { useCart } from "../context/CartContext";

// 商品一覧ページのコンポーネント
const ProductList: React.FC = () => {
  // カートの操作用フック
  const { addToCart, getTotalCount } = useCart();

  // ページ遷移用のフック
  const navigate = useNavigate();

  // カートに商品を追加するハンドラー
  const handleAddToCart = (productId: number) => {
    // 商品データから該当する商品を探す
    const product = products.find((p) => p.id === productId);

    // 商品が見つからない場合は何もしない（フォールバック）
    if (!product) {
      console.log("商品が見つかりませんでした。ID: " + productId);
      return;
    }

    // カートに追加する
    addToCart(product);

    // 追加できたことをアラートで知らせる
    alert(product.name + " をカートに追加しました！");
  };

  // カートページに遷移するハンドラー
  const handleGoToCart = () => {
    navigate("/cart");
  };

  return (
    <div style={{ padding: "20px", maxWidth: "1200px", margin: "0 auto" }}>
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
        <h1 style={{ margin: 0 }}>商品一覧</h1>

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

      {/* 商品一覧のグリッド表示 */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
          gap: "20px",
        }}
      >
        {/* 商品データをループして1つずつ表示する */}
        {products && products.length > 0 ? (
          // 商品がある場合
          products.map((product) => {
            return (
              <div
                key={product.id}
                style={{
                  border: "1px solid #ddd",
                  borderRadius: "8px",
                  padding: "15px",
                  backgroundColor: "#fff",
                  boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
                }}
              >
                {/* 商品画像 */}
                <img
                  src={product.image || "https://placehold.co/300x300?text=No+Image"}
                  alt={product.name || "商品画像"}
                  style={{
                    width: "100%",
                    height: "200px",
                    objectFit: "cover",
                    borderRadius: "4px",
                  }}
                />

                {/* 商品名 */}
                <h3 style={{ marginTop: "10px", marginBottom: "5px" }}>
                  {product.name || "名称未設定"}
                </h3>

                {/* 商品説明 */}
                <p
                  style={{
                    color: "#666",
                    fontSize: "14px",
                    minHeight: "40px",
                  }}
                >
                  {product.description || "説明はありません"}
                </p>

                {/* 価格表示 */}
                <p
                  style={{
                    fontSize: "20px",
                    fontWeight: "bold",
                    color: "#e74c3c",
                  }}
                >
                  ¥{product.price !== undefined && product.price !== null
                    ? product.price.toLocaleString()
                    : "---"}
                </p>

                {/* カートに追加ボタン */}
                <button
                  onClick={() => handleAddToCart(product.id)}
                  style={{
                    width: "100%",
                    padding: "10px",
                    backgroundColor: "#2ecc71",
                    color: "white",
                    border: "none",
                    borderRadius: "5px",
                    cursor: "pointer",
                    fontSize: "16px",
                  }}
                >
                  カートに追加
                </button>
              </div>
            );
          })
        ) : (
          // 商品がない場合（フォールバック）
          <p>商品がありません。</p>
        )}
      </div>
    </div>
  );
};

// コンポーネントをエクスポートする
export default ProductList;

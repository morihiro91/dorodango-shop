// ====================================
// カートページ
// カートに入っている商品を一覧表示する
// 数量の変更や削除もできる
// ====================================

import React from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import products from "../data/products";
import { getComboDiscount, getComboDiscountLabel, getComboRecommendation } from "../utils/discount";

// カートページのコンポーネント
const Cart: React.FC = () => {
  // カートの操作用フック
  const { cartItems, removeFromCart, updateQuantity, getTotalPrice, addToCart } =
    useCart();

  // ページ遷移用のフック
  const navigate = useNavigate();

  // 商品一覧ページに戻るハンドラー
  const handleBackToProducts = () => {
    navigate("/");
  };

  // お届け先入力ページに進むハンドラー
  const handleProceedToShipping = () => {
    // カートが空の場合は先に進めない（フォールバック）
    if (!cartItems || cartItems.length === 0) {
      alert("カートに商品が入っていません。");
      return;
    }
    navigate("/shipping");
  };

  // 数量を増やすハンドラー
  const handleIncreaseQuantity = (productId: number, currentQuantity: number) => {
    // 念のため現在の数量をチェック（フォールバック）
    const newQuantity = (currentQuantity || 0) + 1;

    // 数量が99を超えないようにする（フォールバック）
    if (newQuantity > 99) {
      alert("数量は99個までです。");
      return;
    }

    updateQuantity(productId, newQuantity);
  };

  // 数量を減らすハンドラー
  const handleDecreaseQuantity = (productId: number, currentQuantity: number) => {
    // 念のため現在の数量をチェック（フォールバック）
    const newQuantity = (currentQuantity || 1) - 1;

    // 数量が0になったら削除するか確認する
    if (newQuantity <= 0) {
      const confirmDelete = window.confirm("この商品をカートから削除しますか？");
      if (confirmDelete) {
        removeFromCart(productId);
      }
      return;
    }

    updateQuantity(productId, newQuantity);
  };

  const comboDiscount = getComboDiscount(cartItems);
  const comboLabel = getComboDiscountLabel(cartItems);

  // 商品を削除するハンドラー
  const handleRemoveItem = (productId: number) => {
    // 削除前に確認する
    const confirmDelete = window.confirm("この商品をカートから削除しますか？");
    if (confirmDelete) {
      removeFromCart(productId);
    }
  };

  return (
    <div style={{ padding: "20px", maxWidth: "900px", margin: "0 auto" }}>
      {/* ページのヘッダー部分 - page-headerクラスで統一スタイルを適用する */}
      <div className="page-header">
        <h1>カート</h1>
      </div>

      {/* カートの中身を表示する */}
      {cartItems && cartItems.length > 0 ? (
        // カートに商品がある場合
        <div>
          {/* 各商品を1つずつ表示する */}
          {cartItems.map((item) => {
            // 念のためnullチェック（フォールバック）
            if (!item || !item.product) {
              return null;
            }

            return (
              // cardクラスで統一されたカードスタイルを適用する
              <div
                key={item.product.id}
                className="card"
                style={{
                  display: "flex",
                  alignItems: "center",
                  padding: "15px",
                  marginBottom: "10px",
                  borderRadius: "var(--radius-lg)",
                  gap: "15px",
                }}
              >
                {/* 商品画像 */}
                <img
                  src={item.product.image || "https://placehold.co/100x100?text=No+Image"}
                  alt={item.product.name || "商品画像"}
                  style={{
                    width: "100px",
                    height: "100px",
                    objectFit: "cover",
                    borderRadius: "var(--radius-md)",
                  }}
                />

                {/* 商品情報 */}
                <div style={{ flex: 1 }}>
                  {/* 商品名 */}
                  <h3 style={{ margin: "0 0 5px 0" }}>
                    {item.product.name || "名称未設定"}
                  </h3>

                  {/* 価格 - プライマリーカラーで統一する */}
                  <p style={{ margin: "0", color: "var(--color-primary)", fontWeight: "bold" }}>
                    ¥{item.product.price !== undefined && item.product.price !== null
                      ? item.product.price.toLocaleString()
                      : "---"}
                  </p>
                </div>

                {/* 数量変更ボタン - ピル型のボタンにする */}
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  {/* マイナスボタン - プライマリーカラーのピル型ボタン */}
                  <button
                    onClick={() =>
                      handleDecreaseQuantity(item.product.id, item.quantity)
                    }
                    style={{
                      width: "35px",
                      height: "35px",
                      fontSize: "18px",
                      cursor: "pointer",
                      border: "none",
                      borderRadius: "var(--radius-md)",
                      backgroundColor: "var(--color-primary-bg)",
                      color: "var(--color-primary)",
                      fontWeight: "bold",
                      transition: "all var(--transition-fast)",
                    }}
                  >
                    -
                  </button>

                  {/* 現在の数量 */}
                  <span style={{ fontSize: "18px", minWidth: "30px", textAlign: "center", fontWeight: "600" }}>
                    {item.quantity || 0}
                  </span>

                  {/* プラスボタン - プライマリーカラーのピル型ボタン */}
                  <button
                    onClick={() =>
                      handleIncreaseQuantity(item.product.id, item.quantity)
                    }
                    style={{
                      width: "35px",
                      height: "35px",
                      fontSize: "18px",
                      cursor: "pointer",
                      border: "none",
                      borderRadius: "var(--radius-md)",
                      backgroundColor: "var(--color-primary-bg)",
                      color: "var(--color-primary)",
                      fontWeight: "bold",
                      transition: "all var(--transition-fast)",
                    }}
                  >
                    +
                  </button>
                </div>

                {/* 小計 */}
                <div style={{ minWidth: "100px", textAlign: "right" }}>
                  <p style={{ margin: "0", fontWeight: "bold", fontSize: "16px" }}>
                    ¥{item.product.price && item.quantity
                      ? (item.product.price * item.quantity).toLocaleString()
                      : "---"}
                  </p>
                </div>

                {/* 削除ボタン - btn-dangerクラスで統一スタイルを適用する */}
                <button
                  className="btn-danger"
                  onClick={() => handleRemoveItem(item.product.id)}
                >
                  削除
                </button>
              </div>
            );
          })}

          {/* セット割引のおすすめバナー */}
          {(() => {
            const recommendation = getComboRecommendation(cartItems);
            if (!recommendation) return null;

            const recommendProduct = products.find((p) => p.id === recommendation.recommendProductId);
            if (!recommendProduct) return null;

            const handleAddRecommend = () => {
              addToCart(recommendProduct);
              alert(recommendProduct.name + " をカートに追加しました！\nセット割引で500円引きになります！");
            };

            return (
              <div
                style={{
                  marginTop: "15px",
                  padding: "15px",
                  backgroundColor: "var(--color-warning-bg)",
                  borderRadius: "var(--radius-lg)",
                  border: "2px solid var(--color-warning)",
                  display: "flex",
                  alignItems: "center",
                  gap: "15px",
                }}
              >
                <img
                  src={recommendProduct.image || "https://placehold.co/80x80?text=No+Image"}
                  alt={recommendProduct.name || "商品画像"}
                  style={{
                    width: "80px",
                    height: "80px",
                    objectFit: "cover",
                    borderRadius: "var(--radius-md)",
                    border: "1px solid var(--color-border)",
                    flexShrink: 0,
                  }}
                />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: "bold", color: "var(--color-warning)", fontSize: "14px", marginBottom: "4px" }}>
                    セット割引でおトク！
                  </div>
                  <div style={{ fontSize: "13px", color: "var(--color-text-secondary)", marginBottom: "6px" }}>
                    カートの「{recommendation.currentProductName}」に「{recommendProduct.name}」を追加すると
                    <span style={{ fontWeight: "bold", color: "var(--color-primary)" }}> 500円引き </span>
                    になります！
                  </div>
                  <div style={{ fontSize: "13px", color: "var(--color-text-muted)" }}>
                    {recommendProduct.name}: ¥{recommendProduct.price.toLocaleString()}
                    → セット割引後
                    <span style={{ fontWeight: "bold", color: "var(--color-success)" }}>
                      {" "}実質¥{(recommendProduct.price - 500).toLocaleString()}
                    </span>
                  </div>
                </div>
                <button
                  className="btn-accent"
                  onClick={handleAddRecommend}
                  style={{ whiteSpace: "nowrap", flexShrink: 0 }}
                >
                  追加する
                </button>
              </div>
            );
          })()}

          {/* 合計金額の表示 - 高さのある背景色でセクションを区切る */}
          <div
            style={{
              marginTop: "20px",
              padding: "20px",
              backgroundColor: "var(--color-bg-elevated)",
              borderRadius: "var(--radius-lg)",
            }}
          >
            {/* 商品小計 */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                padding: "5px 0",
                fontSize: "16px",
              }}
            >
              <span>商品小計</span>
              <span>¥{(getTotalPrice() || 0).toLocaleString()}</span>
            </div>

            {/* セット割引 */}
            {comboDiscount > 0 && (
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  padding: "5px 0",
                  color: "var(--color-warning)",
                  fontWeight: "bold",
                  fontSize: "15px",
                }}
              >
                <span>{comboLabel}</span>
                <span>-¥{comboDiscount.toLocaleString()}</span>
              </div>
            )}

            {/* 合計金額 */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginTop: "10px",
                paddingTop: "10px",
                borderTop: "2px solid var(--color-border)",
                fontWeight: "bold",
                fontSize: "20px",
              }}
            >
              <span>合計金額</span>
              <span>¥{Math.max(0, (getTotalPrice() || 0) - comboDiscount).toLocaleString()}</span>
            </div>
          </div>

          {/* ボタン群 */}
          <div
            style={{
              marginTop: "20px",
              display: "flex",
              justifyContent: "space-between",
            }}
          >
            {/* 買い物を続けるボタン - btn-secondaryクラスで統一スタイルを適用する */}
            <button
              className="btn-secondary"
              onClick={handleBackToProducts}
            >
              ← 買い物を続ける
            </button>

            {/* レジに進むボタン - btn-accentクラスで統一スタイルを適用する */}
            <button
              className="btn-accent"
              onClick={handleProceedToShipping}
            >
              レジに進む →
            </button>
          </div>
        </div>
      ) : (
        // カートが空の場合（フォールバック） - エレガントな空状態を表示する
        <div style={{ textAlign: "center", padding: "60px 20px" }}>
          {/* 空カートのメッセージ - ミュートカラーで控えめに表示する */}
          <p style={{ fontSize: "20px", color: "var(--color-text-muted)", marginBottom: "8px", fontWeight: "500" }}>
            カートに商品が入っていません
          </p>
          {/* サブテキスト - さらに控えめなトーンで案内する */}
          <p style={{ fontSize: "14px", color: "var(--color-text-muted)", marginBottom: "24px" }}>
            商品一覧から気になるアイテムを追加してみましょう
          </p>
          {/* 商品一覧へ戻るボタン - btn-primaryクラスで目立たせる */}
          <button
            className="btn-primary"
            onClick={handleBackToProducts}
          >
            商品一覧へ戻る
          </button>
        </div>
      )}
    </div>
  );
};

// コンポーネントをエクスポートする
export default Cart;

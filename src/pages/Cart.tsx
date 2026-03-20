// ====================================
// カートページ
// カートに入っている商品を一覧表示する
// 数量の変更や削除もできる
// ====================================

import React from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import products from "../data/products";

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

  // セット割引の金額を計算する関数
  // デニムジーンズ（商品ID:2）とプレミアムTシャツ（商品ID:1）の両方がカートに入っていたら500円引き
  // クーポンではなく、自動的に適用される割引
  const getComboDiscount = (): number => {
    // カートが空の場合は0を返す（フォールバック）
    if (!cartItems || cartItems.length === 0) {
      return 0;
    }

    // プレミアムTシャツ（商品ID:1）がカートに入っているか確認する
    const hasTshirt = cartItems.find((item) => {
      // 念のためnullチェック（フォールバック）
      if (!item || !item.product) {
        return false;
      }
      return item.product.id === 1;
    });

    // デニムジーンズ（商品ID:2）がカートに入っているか確認する
    const hasJeans = cartItems.find((item) => {
      // 念のためnullチェック（フォールバック）
      if (!item || !item.product) {
        return false;
      }
      return item.product.id === 2;
    });

    // 両方カートに入っている場合は500円引き
    if (hasTshirt && hasJeans) {
      return 500;
    }

    // どちらか片方しかない場合は割引なし
    return 0;
  };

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
      {/* ページのヘッダー部分 */}
      <div
        style={{
          marginBottom: "30px",
          borderBottom: "2px solid #333",
          paddingBottom: "15px",
        }}
      >
        <h1>🛒 カート</h1>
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
              <div
                key={item.product.id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  padding: "15px",
                  marginBottom: "10px",
                  border: "1px solid #ddd",
                  borderRadius: "8px",
                  backgroundColor: "#fff",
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
                    borderRadius: "4px",
                  }}
                />

                {/* 商品情報 */}
                <div style={{ flex: 1 }}>
                  {/* 商品名 */}
                  <h3 style={{ margin: "0 0 5px 0" }}>
                    {item.product.name || "名称未設定"}
                  </h3>

                  {/* 価格 */}
                  <p style={{ margin: "0", color: "#e74c3c", fontWeight: "bold" }}>
                    ¥{item.product.price !== undefined && item.product.price !== null
                      ? item.product.price.toLocaleString()
                      : "---"}
                  </p>
                </div>

                {/* 数量変更ボタン */}
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  {/* マイナスボタン */}
                  <button
                    onClick={() =>
                      handleDecreaseQuantity(item.product.id, item.quantity)
                    }
                    style={{
                      width: "35px",
                      height: "35px",
                      fontSize: "18px",
                      cursor: "pointer",
                      border: "1px solid #ccc",
                      borderRadius: "4px",
                      backgroundColor: "#f5f5f5",
                    }}
                  >
                    -
                  </button>

                  {/* 現在の数量 */}
                  <span style={{ fontSize: "18px", minWidth: "30px", textAlign: "center" }}>
                    {item.quantity || 0}
                  </span>

                  {/* プラスボタン */}
                  <button
                    onClick={() =>
                      handleIncreaseQuantity(item.product.id, item.quantity)
                    }
                    style={{
                      width: "35px",
                      height: "35px",
                      fontSize: "18px",
                      cursor: "pointer",
                      border: "1px solid #ccc",
                      borderRadius: "4px",
                      backgroundColor: "#f5f5f5",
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

                {/* 削除ボタン */}
                <button
                  onClick={() => handleRemoveItem(item.product.id)}
                  style={{
                    padding: "8px 12px",
                    backgroundColor: "#e74c3c",
                    color: "white",
                    border: "none",
                    borderRadius: "4px",
                    cursor: "pointer",
                  }}
                >
                  削除
                </button>
              </div>
            );
          })}

          {/* セット割引のおすすめバナー */}
          {/* プレミアムTシャツかデニムジーンズの片方だけカートに入っている場合に表示する */}
          {(() => {
            // カートが空の場合は何も表示しない（フォールバック）
            if (!cartItems || cartItems.length === 0) {
              return null;
            }

            // プレミアムTシャツ（商品ID:1）がカートに入っているか確認する
            const hasTshirt = cartItems.find((item) => {
              if (!item || !item.product) {
                return false;
              }
              return item.product.id === 1;
            });

            // デニムジーンズ（商品ID:2）がカートに入っているか確認する
            const hasJeans = cartItems.find((item) => {
              if (!item || !item.product) {
                return false;
              }
              return item.product.id === 2;
            });

            // 両方入っている場合はおすすめ不要（すでにセット割引が適用される）
            if (hasTshirt && hasJeans) {
              return null;
            }

            // どちらも入っていない場合もおすすめ不要
            if (!hasTshirt && !hasJeans) {
              return null;
            }

            // 片方だけ入っている場合、もう片方をおすすめする
            // おすすめする商品のIDと名前を決める
            let recommendProductId = 0;
            let recommendProductName = "";
            let currentProductName = "";

            if (hasTshirt && !hasJeans) {
              // Tシャツだけ入っている → ジーンズをおすすめ
              recommendProductId = 2;
              recommendProductName = "デニムジーンズ";
              currentProductName = "プレミアムTシャツ";
            } else if (hasJeans && !hasTshirt) {
              // ジーンズだけ入っている → Tシャツをおすすめ
              recommendProductId = 1;
              recommendProductName = "プレミアムTシャツ";
              currentProductName = "デニムジーンズ";
            }

            // おすすめ商品のデータを取得する
            const recommendProduct = products.find((p) => p.id === recommendProductId);

            // 商品データが見つからない場合は何も表示しない（フォールバック）
            if (!recommendProduct) {
              return null;
            }

            // おすすめ商品をカートに追加するハンドラー
            const handleAddRecommend = () => {
              addToCart(recommendProduct);
              alert(recommendProduct.name + " をカートに追加しました！\nセット割引で500円引きになります！");
            };

            return (
              <div
                style={{
                  marginTop: "15px",
                  padding: "15px",
                  backgroundColor: "#fff8e1",
                  borderRadius: "8px",
                  border: "2px solid #ffb300",
                  display: "flex",
                  alignItems: "center",
                  gap: "15px",
                }}
              >
                {/* おすすめ商品の画像 */}
                <img
                  src={recommendProduct.image || "https://placehold.co/80x80?text=No+Image"}
                  alt={recommendProduct.name || "商品画像"}
                  style={{
                    width: "80px",
                    height: "80px",
                    objectFit: "cover",
                    borderRadius: "6px",
                    border: "1px solid #eee",
                    flexShrink: 0,
                  }}
                />

                {/* おすすめ情報 */}
                <div style={{ flex: 1 }}>
                  {/* おすすめタイトル */}
                  <div style={{ fontWeight: "bold", color: "#e65100", fontSize: "14px", marginBottom: "4px" }}>
                    💡 セット割引でおトク！
                  </div>

                  {/* おすすめ説明文 */}
                  <div style={{ fontSize: "13px", color: "#555", marginBottom: "6px" }}>
                    カートの「{currentProductName}」に「{recommendProductName}」を追加すると
                    <span style={{ fontWeight: "bold", color: "#e74c3c" }}> 500円引き </span>
                    になります！
                  </div>

                  {/* おすすめ商品の価格 */}
                  <div style={{ fontSize: "13px", color: "#888" }}>
                    {recommendProductName}: ¥{recommendProduct.price ? recommendProduct.price.toLocaleString() : "---"}
                    → セット割引後
                    <span style={{ fontWeight: "bold", color: "#2ecc71" }}>
                      {" "}実質¥{recommendProduct.price ? (recommendProduct.price - 500).toLocaleString() : "---"}
                    </span>
                  </div>
                </div>

                {/* カートに追加ボタン */}
                <button
                  onClick={handleAddRecommend}
                  style={{
                    padding: "10px 16px",
                    backgroundColor: "#ff8f00",
                    color: "white",
                    border: "none",
                    borderRadius: "5px",
                    cursor: "pointer",
                    fontSize: "14px",
                    fontWeight: "bold",
                    whiteSpace: "nowrap",
                    flexShrink: 0,
                  }}
                >
                  追加する
                </button>
              </div>
            );
          })()}

          {/* 合計金額の表示 */}
          <div
            style={{
              marginTop: "20px",
              padding: "20px",
              backgroundColor: "#f9f9f9",
              borderRadius: "8px",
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
              <span>
                ¥{getTotalPrice() !== undefined && getTotalPrice() !== null
                  ? getTotalPrice().toLocaleString()
                  : "0"}
              </span>
            </div>

            {/* セット割引（デニムジーンズ＋プレミアムTシャツが両方カートにある場合に自動表示） */}
            {getComboDiscount() > 0 && (
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  padding: "5px 0",
                  color: "#e67e22",
                  fontWeight: "bold",
                  fontSize: "15px",
                }}
              >
                <span>セット割引（Tシャツ＋ジーンズ）</span>
                <span>-¥{getComboDiscount().toLocaleString()}</span>
              </div>
            )}

            {/* 合計金額（セット割引を引いた金額） */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginTop: "10px",
                paddingTop: "10px",
                borderTop: "2px solid #333",
                fontWeight: "bold",
                fontSize: "20px",
              }}
            >
              <span>合計金額</span>
              <span>
                ¥{(() => {
                  // 商品小計を取得する
                  const subtotal = getTotalPrice() || 0;
                  // セット割引を取得する
                  const combo = getComboDiscount();
                  // 合計を計算する（0未満にならないようにする、フォールバック）
                  const total = subtotal - combo;
                  if (total < 0) {
                    return "0";
                  }
                  return total.toLocaleString();
                })()}
              </span>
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
            {/* 買い物を続けるボタン */}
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
              ← 買い物を続ける
            </button>

            {/* レジに進むボタン */}
            <button
              onClick={handleProceedToShipping}
              style={{
                padding: "12px 30px",
                backgroundColor: "#ff6600",
                color: "white",
                border: "none",
                borderRadius: "5px",
                cursor: "pointer",
                fontSize: "16px",
              }}
            >
              レジに進む →
            </button>
          </div>
        </div>
      ) : (
        // カートが空の場合（フォールバック）
        <div style={{ textAlign: "center", padding: "50px 0" }}>
          <p style={{ fontSize: "18px", color: "#999" }}>
            カートに商品が入っていません。
          </p>
          <button
            onClick={handleBackToProducts}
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
      )}
    </div>
  );
};

// コンポーネントをエクスポートする
export default Cart;

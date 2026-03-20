// ====================================
// 注文明細ページ
// 注文完了後に注文の詳細情報を表示する
// 注文番号、注文日時、商品一覧、決済方法、合計金額などを表示する
// ====================================

import React from "react";
import { useNavigate, useLocation } from "react-router-dom";

// 注文明細に表示する商品の型定義
type OrderItem = {
  // 商品名
  name: string;
  // 商品の価格（税込・1個あたり）
  price: number;
  // 数量
  quantity: number;
  // 商品画像のURL
  image: string;
};

// 注文データの型定義
// Payment.tsxからnavigateのstateで渡される
type OrderData = {
  // 注文番号
  orderNumber: string;
  // 注文日時（文字列で渡される）
  orderDate: string;
  // 注文した商品の一覧
  items: OrderItem[];
  // 合計金額
  totalPrice: number;
  // 選択された決済方法のID
  paymentMethodId: string;
  // 選択された決済方法の名前
  paymentMethodName: string;
};

// 注文明細ページのコンポーネント
const OrderDetail: React.FC = () => {
  // ページ遷移用のフック
  const navigate = useNavigate();

  // 前のページから渡されたstateを取得する
  const location = useLocation();

  // stateから注文データを取り出す
  // stateが存在しない場合はnullにする（フォールバック）
  let orderData: OrderData | null = null;
  if (location && location.state) {
    // location.stateはany型なので、念のためキャストする
    const stateData = location.state as OrderData;

    // 最低限のデータがあるかチェックする（フォールバック）
    if (stateData && stateData.orderNumber && stateData.items) {
      orderData = stateData;
    }
  }

  // トップページに戻るハンドラー
  const handleBackToTop = () => {
    navigate("/");
  };

  // 注文データがない場合のフォールバック表示
  // 直接URLにアクセスした場合などにここに来る
  if (!orderData) {
    return (
      <div style={{ padding: "20px", maxWidth: "800px", margin: "0 auto" }}>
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
          <h2 style={{ color: "#999" }}>注文情報が見つかりませんでした</h2>
          <p style={{ color: "#999" }}>
            注文明細を表示するには、注文を完了してからアクセスしてください。
          </p>

          {/* トップに戻るボタン */}
          <button
            onClick={handleBackToTop}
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
            トップページに戻る
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: "20px", maxWidth: "800px", margin: "0 auto" }}>
      {/* 注文完了メッセージ */}
      <div
        style={{
          textAlign: "center",
          padding: "30px 20px",
          marginBottom: "30px",
          backgroundColor: "#f0fff0",
          borderRadius: "8px",
          border: "2px solid #2ecc71",
        }}
      >
        {/* 完了アイコン */}
        <div style={{ fontSize: "50px", marginBottom: "10px" }}>✅</div>

        {/* 完了メッセージ */}
        <h1 style={{ color: "#2ecc71", marginBottom: "10px", fontSize: "24px" }}>
          ご注文ありがとうございます！
        </h1>

        {/* 説明文 */}
        <p style={{ fontSize: "14px", color: "#666", margin: 0 }}>
          ご注文を受け付けました。確認メールをお送りしますのでご確認ください。
          <br />
          （デモのため実際にはメールは送信されません）
        </p>
      </div>

      {/* ページのヘッダー部分 */}
      <div
        style={{
          marginBottom: "25px",
          borderBottom: "2px solid #333",
          paddingBottom: "15px",
        }}
      >
        <h2 style={{ margin: 0 }}>📋 注文明細</h2>
      </div>

      {/* 注文基本情報 */}
      <div
        style={{
          padding: "20px",
          backgroundColor: "#fff",
          borderRadius: "8px",
          border: "1px solid #ddd",
          marginBottom: "20px",
        }}
      >
        {/* 注文番号 */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            padding: "8px 0",
            borderBottom: "1px solid #eee",
          }}
        >
          <span style={{ fontWeight: "bold", color: "#555" }}>注文番号</span>
          <span style={{ fontFamily: "monospace", fontSize: "16px" }}>
            {orderData.orderNumber || "---"}
          </span>
        </div>

        {/* 注文日時 */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            padding: "8px 0",
            borderBottom: "1px solid #eee",
          }}
        >
          <span style={{ fontWeight: "bold", color: "#555" }}>注文日時</span>
          <span>{orderData.orderDate || "---"}</span>
        </div>

        {/* 決済方法 */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            padding: "8px 0",
          }}
        >
          <span style={{ fontWeight: "bold", color: "#555" }}>決済方法</span>
          <span>{orderData.paymentMethodName || "---"}</span>
        </div>
      </div>

      {/* 注文商品一覧 */}
      <div
        style={{
          padding: "20px",
          backgroundColor: "#fff",
          borderRadius: "8px",
          border: "1px solid #ddd",
          marginBottom: "20px",
        }}
      >
        <h3 style={{ marginTop: 0, marginBottom: "15px" }}>ご注文商品</h3>

        {/* 商品を1つずつ表示する */}
        {orderData.items && orderData.items.length > 0 ? (
          orderData.items.map((item, index) => {
            // 念のためnullチェック（フォールバック）
            if (!item) {
              return null;
            }

            return (
              <div
                key={index}
                style={{
                  display: "flex",
                  alignItems: "center",
                  padding: "12px 0",
                  borderBottom:
                    index < orderData!.items.length - 1
                      ? "1px solid #eee"
                      : "none",
                  gap: "15px",
                }}
              >
                {/* 商品画像 */}
                <img
                  src={item.image || "https://placehold.co/80x80?text=No+Image"}
                  alt={item.name || "商品画像"}
                  style={{
                    width: "70px",
                    height: "70px",
                    objectFit: "cover",
                    borderRadius: "4px",
                    border: "1px solid #eee",
                  }}
                />

                {/* 商品情報 */}
                <div style={{ flex: 1 }}>
                  {/* 商品名 */}
                  <div style={{ fontWeight: "bold", marginBottom: "4px" }}>
                    {item.name || "名称未設定"}
                  </div>

                  {/* 単価と数量 */}
                  <div style={{ color: "#888", fontSize: "13px" }}>
                    ¥{item.price !== undefined && item.price !== null
                      ? item.price.toLocaleString()
                      : "---"}{" "}
                    × {item.quantity || 0}個
                  </div>
                </div>

                {/* 小計 */}
                <div
                  style={{
                    fontWeight: "bold",
                    fontSize: "16px",
                    whiteSpace: "nowrap",
                  }}
                >
                  ¥{item.price !== undefined && item.price !== null && item.quantity
                    ? (item.price * item.quantity).toLocaleString()
                    : "---"}
                </div>
              </div>
            );
          })
        ) : (
          // 商品がない場合（フォールバック）
          <p style={{ color: "#999" }}>商品情報がありません。</p>
        )}

        {/* 合計金額 */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            marginTop: "15px",
            paddingTop: "15px",
            borderTop: "2px solid #333",
          }}
        >
          <span style={{ fontWeight: "bold", fontSize: "18px" }}>合計金額</span>
          <span
            style={{
              fontWeight: "bold",
              fontSize: "22px",
              color: "#e74c3c",
            }}
          >
            ¥{orderData.totalPrice !== undefined && orderData.totalPrice !== null
              ? orderData.totalPrice.toLocaleString()
              : "0"}
          </span>
        </div>
      </div>

      {/* 注意書き */}
      <div
        style={{
          padding: "15px",
          backgroundColor: "#fffbe6",
          borderRadius: "8px",
          border: "1px solid #f0e68c",
          marginBottom: "30px",
          fontSize: "13px",
          color: "#666",
        }}
      >
        <p style={{ margin: "0 0 5px 0", fontWeight: "bold" }}>⚠️ ご注意</p>
        <p style={{ margin: 0 }}>
          ・このページはデモ用です。実際の注文処理は行われていません。
          <br />
          ・注文番号は毎回ランダムに生成されます。
          <br />
          ・ページを離れると注文明細は再表示できません。必要な場合はスクリーンショット等で保存してください。
        </p>
      </div>

      {/* トップページに戻るボタン */}
      <div style={{ textAlign: "center" }}>
        <button
          onClick={handleBackToTop}
          style={{
            padding: "15px 50px",
            backgroundColor: "#3498db",
            color: "white",
            border: "none",
            borderRadius: "5px",
            cursor: "pointer",
            fontSize: "16px",
          }}
        >
          トップページに戻る
        </button>
      </div>
    </div>
  );
};

// コンポーネントをエクスポートする
export default OrderDetail;

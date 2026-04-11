import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import * as M from "../domain/money";
import type { OrderData } from "../domain/order";

const OrderDetail: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const stateData = location.state as OrderData | undefined;
  const orderData =
    stateData?.orderNumber && stateData?.items ? stateData : null;

  if (!orderData) {
    return (
      <div style={{ padding: "20px", maxWidth: "800px", margin: "0 auto" }}>
        <div className="card" style={{ textAlign: "center", padding: "60px 20px" }}>
          <div style={{ fontSize: "60px", marginBottom: "20px" }}>😢</div>
          <h2 style={{ color: "var(--color-text-muted)" }}>注文情報が見つかりませんでした</h2>
          <p style={{ color: "var(--color-text-muted)" }}>
            注文明細を表示するには、注文を完了してからアクセスしてください。
          </p>
          <button onClick={() => navigate("/")} className="btn-primary" style={{ marginTop: "20px" }}>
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
          backgroundColor: "var(--color-success-bg)",
          borderRadius: "var(--radius-lg)",
          border: "2px solid var(--color-success)",
        }}
      >
        <div style={{ fontSize: "50px", marginBottom: "10px" }}>✅</div>
        <h1 style={{ color: "var(--color-success)", marginBottom: "10px", fontSize: "24px" }}>
          ご注文ありがとうございます！
        </h1>
        <p style={{ fontSize: "14px", color: "var(--color-text-secondary)", margin: 0 }}>
          ご注文を受け付けました。確認メールをお送りしますのでご確認ください。
          <br />
          （デモのため実際にはメールは送信されません）
        </p>
      </div>

      <div className="page-header">
        <h2>📋 注文明細</h2>
      </div>

      {/* 注文基本情報 */}
      <div className="card" style={{ padding: "20px", marginBottom: "20px" }}>
        {[
          { label: "注文番号", value: orderData.orderNumber, mono: true },
          { label: "注文日時", value: orderData.orderDate },
          { label: "決済方法", value: orderData.paymentMethodName },
        ].map((row, i, arr) => (
          <div
            key={row.label}
            style={{
              display: "flex",
              justifyContent: "space-between",
              padding: "8px 0",
              borderBottom: i < arr.length - 1 ? "1px solid var(--color-border-light)" : "none",
            }}
          >
            <span style={{ fontWeight: "bold", color: "var(--color-text-secondary)" }}>{row.label}</span>
            <span style={row.mono ? { fontFamily: "monospace", fontSize: "16px" } : undefined}>
              {row.value}
            </span>
          </div>
        ))}
      </div>

      {/* 注文商品一覧 */}
      <div className="card" style={{ padding: "20px", marginBottom: "20px" }}>
        <h3 style={{ marginTop: 0, marginBottom: "15px" }}>ご注文商品</h3>

        {orderData.items.map((item, index) => (
          <div
            key={index}
            style={{
              display: "flex",
              alignItems: "center",
              padding: "12px 0",
              borderBottom: index < orderData.items.length - 1 ? "1px solid var(--color-border-light)" : "none",
              gap: "15px",
            }}
          >
            <img
              src={item.image}
              alt={item.name}
              style={{
                width: "70px",
                height: "70px",
                objectFit: "cover",
                borderRadius: "var(--radius-sm)",
                border: "1px solid var(--color-border-light)",
              }}
            />
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: "bold", marginBottom: "4px" }}>{item.name}</div>
              <div style={{ color: "var(--color-text-muted)", fontSize: "13px" }}>
                {M.format(item.price)} × {item.quantity}個
              </div>
            </div>
            <div style={{ fontWeight: "bold", fontSize: "16px", whiteSpace: "nowrap" }}>
              {M.format(M.multiply(item.price, item.quantity))}
            </div>
          </div>
        ))}

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            marginTop: "15px",
            paddingTop: "15px",
            borderTop: "2px solid var(--color-text)",
          }}
        >
          <span style={{ fontWeight: "bold", fontSize: "18px" }}>合計金額</span>
          <span style={{ fontWeight: "bold", fontSize: "22px", color: "var(--color-primary)" }}>
            {M.format(orderData.totalPrice)}
          </span>
        </div>
      </div>

      {/* 注意書き */}
      <div
        style={{
          padding: "15px",
          backgroundColor: "var(--color-warning-bg)",
          borderRadius: "var(--radius-md)",
          border: "1px solid var(--color-warning)",
          marginBottom: "30px",
          fontSize: "13px",
          color: "var(--color-text-secondary)",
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

      <div style={{ textAlign: "center" }}>
        <button onClick={() => navigate("/")} className="btn-primary" style={{ padding: "15px 50px" }}>
          トップページに戻る
        </button>
      </div>
    </div>
  );
};

export default OrderDetail;

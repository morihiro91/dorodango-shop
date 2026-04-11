import React from "react";
import couponDisplayList from "../data/couponDisplayList";

type Props = {
  onClose: () => void;
};

const CouponPopup: React.FC<Props> = ({ onClose }) => (
  <>
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        backgroundColor: "rgba(0, 0, 0, 0.5)",
        backdropFilter: "blur(4px)",
        zIndex: 999,
      }}
    />

    <div
      style={{
        position: "fixed",
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%)",
        width: "90%",
        maxWidth: "550px",
        maxHeight: "80vh",
        backgroundColor: "#fff",
        borderRadius: "var(--radius-lg)",
        boxShadow: "var(--shadow-xl)",
        zIndex: 1000,
        overflow: "hidden",
        display: "flex",
        flexDirection: "column" as const,
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "18px 20px",
          borderBottom: "2px solid var(--color-border-light)",
          background: "linear-gradient(135deg, var(--color-primary), var(--color-primary-dark))",
          color: "#fff",
        }}
      >
        <h2 style={{ margin: 0, fontSize: "18px" }}>
          🎫 利用可能なクーポン一覧
        </h2>
        <button
          onClick={onClose}
          style={{
            background: "none",
            border: "none",
            color: "#fff",
            fontSize: "22px",
            cursor: "pointer",
            padding: "0 5px",
          }}
        >
          ✕
        </button>
      </div>

      <div
        style={{
          padding: "12px 20px",
          backgroundColor: "var(--color-primary-bg)",
          fontSize: "13px",
          color: "var(--color-text-secondary)",
          borderBottom: "1px solid var(--color-border-light)",
        }}
      >
        決済画面のクーポン入力欄にコードを入力してご利用ください。
      </div>

      <div style={{ overflowY: "auto", padding: "15px 20px", flex: 1 }}>
        {couponDisplayList.map((coupon) => (
          <div
            key={coupon.code}
            style={{
              padding: "14px",
              marginBottom: "10px",
              border: "1px solid var(--color-border)",
              borderRadius: "var(--radius-md)",
              backgroundColor: "var(--color-bg-card)",
              transition: "box-shadow var(--transition-fast)",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                marginBottom: "6px",
              }}
            >
              <span style={{ fontSize: "24px" }}>{coupon.icon}</span>
              <div style={{ flex: 1 }}>
                <div
                  style={{
                    fontWeight: "bold",
                    fontSize: "15px",
                    color: coupon.color,
                  }}
                >
                  {coupon.name}
                </div>
              </div>
              <div
                style={{
                  padding: "4px 12px",
                  backgroundColor: coupon.color,
                  color: "#fff",
                  borderRadius: "var(--radius-sm)",
                  fontSize: "16px",
                  fontWeight: "bold",
                  fontFamily: "monospace",
                  letterSpacing: "2px",
                }}
              >
                {coupon.code}
              </div>
            </div>
            <div
              style={{
                fontSize: "13px",
                color: "var(--color-text-secondary)",
                marginBottom: "4px",
                paddingLeft: "34px",
              }}
            >
              {coupon.description}
            </div>
            <div
              style={{
                fontSize: "12px",
                color: "var(--color-text-muted)",
                paddingLeft: "34px",
              }}
            >
              ⚠️ {coupon.condition}
            </div>
          </div>
        ))}
      </div>

      <div
        style={{
          padding: "12px 20px",
          borderTop: "1px solid var(--color-border-light)",
          textAlign: "center",
        }}
      >
        <button
          onClick={onClose}
          className="btn-secondary"
          style={{ padding: "10px 40px" }}
        >
          閉じる
        </button>
      </div>
    </div>
  </>
);

export default CouponPopup;

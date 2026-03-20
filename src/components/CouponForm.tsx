import React, { useState } from "react";
import { AppliedCoupon } from "../data/coupons";
import { CartItem } from "../context/CartContext";
import { validateCoupon, getCouponDiscount } from "../utils/discount";

type Props = {
  cartItems: CartItem[];
  appliedCoupons: AppliedCoupon[];
  onApply: (coupon: AppliedCoupon) => void;
  onRemove: (index: number) => void;
  subtotal: number;
  fee: number;
};

const CouponForm: React.FC<Props> = ({
  cartItems,
  appliedCoupons,
  onApply,
  onRemove,
  subtotal,
  fee,
}) => {
  const [couponCode, setCouponCode] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const discountAmount = getCouponDiscount(appliedCoupons, subtotal, fee);

  const handleApply = () => {
    const trimmedCode = couponCode.trim();
    if (!trimmedCode) {
      setError("クーポンコードを入力してください。");
      setSuccess("");
      return;
    }

    const result = validateCoupon(trimmedCode, cartItems, appliedCoupons);
    if (!result.ok) {
      setError(result.error);
      setSuccess("");
      return;
    }

    onApply(result.coupon);
    setCouponCode("");
    setError("");
    setSuccess(`クーポン「${result.coupon.label}」を適用しました！`);
  };

  const handleRemove = (index: number) => {
    onRemove(index);
    setError("");
    setSuccess("");
  };

  return (
    <div
      style={{
        padding: "20px",
        backgroundColor: "var(--color-bg-card)",
        borderRadius: "var(--radius-lg)",
        border: "1px solid var(--color-border)",
        marginBottom: "20px",
      }}
    >
      <h3 style={{ marginTop: 0, marginBottom: "15px" }}>🎫 クーポンコード</h3>

      {appliedCoupons.length > 0 && (
        <div style={{ marginBottom: "12px" }}>
          {appliedCoupons.map((coupon, i) => (
            <div
              key={coupon.code + "-" + i}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "10px 15px",
                marginBottom: "8px",
                backgroundColor: "var(--color-success-bg)",
                borderRadius: "var(--radius-full)",
                border: "1px solid var(--color-success)",
              }}
            >
              <div>
                <div style={{ fontWeight: "bold", color: "var(--color-success)", fontSize: "14px" }}>
                  ✅ {coupon.label}
                </div>
                <div style={{ fontSize: "12px", color: "var(--color-text-muted)", marginTop: "2px" }}>
                  コード: {coupon.code}
                </div>
              </div>
              <button
                onClick={() => handleRemove(i)}
                className="btn-danger"
                style={{ borderRadius: "var(--radius-full)" }}
              >
                解除
              </button>
            </div>
          ))}
          <div style={{ fontSize: "14px", color: "var(--color-error)", fontWeight: "bold", marginTop: "4px" }}>
            合計割引: -¥{discountAmount.toLocaleString()}
          </div>
        </div>
      )}

      <div>
        <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
          <input
            type="text"
            value={couponCode}
            onChange={(e) => {
              setCouponCode(e.target.value);
              setError("");
              setSuccess("");
            }}
            placeholder={appliedCoupons.length > 0 ? "別のクーポンコードを追加" : "クーポンコードを入力"}
            className={"input-field" + (error ? " input-field-error" : "")}
            style={{ flex: 1 }}
          />
          <button
            onClick={handleApply}
            style={{
              padding: "10px 20px",
              background: "linear-gradient(135deg, var(--color-primary), var(--color-primary-dark))",
              color: "white",
              border: "none",
              borderRadius: "var(--radius-md)",
              cursor: "pointer",
              fontSize: "14px",
              fontWeight: "600",
              whiteSpace: "nowrap",
              transition: "all var(--transition-normal)",
              boxShadow: "0 2px 8px rgba(99, 102, 241, 0.3)",
            }}
          >
            適用する
          </button>
        </div>

        {error && (
          <p style={{ color: "var(--color-error)", fontSize: "13px", marginTop: "8px", marginBottom: "0" }}>
            {error}
          </p>
        )}
        {success && (
          <p style={{ color: "var(--color-success)", fontSize: "13px", marginTop: "8px", marginBottom: "0" }}>
            {success}
          </p>
        )}
      </div>
    </div>
  );
};

export default CouponForm;

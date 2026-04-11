import React from "react";
import type { CartItem } from "../domain/cart";
import type { AppliedCoupon } from "../domain/discount";

type Props = {
  cartItems: CartItem[];
  subtotal: number;
  fee: number;
  selectedPayment: string;
  couponDiscount: number;
  comboDiscount: number;
  comboDiscountLabel: string | null;
  grandTotal: number;
  appliedCoupons: AppliedCoupon[];
};

const OrderSummary: React.FC<Props> = ({
  cartItems,
  subtotal,
  fee,
  selectedPayment,
  couponDiscount,
  comboDiscount,
  comboDiscountLabel,
  grandTotal,
  appliedCoupons,
}) => (
  <div
    style={{
      padding: "20px",
      backgroundColor: "var(--color-bg-elevated)",
      borderRadius: "var(--radius-lg)",
      marginBottom: "20px",
    }}
  >
    <h3 style={{ marginTop: 0 }}>ご注文内容</h3>

    {cartItems.length > 0 ? (
      cartItems.map((item) => (
        <div
          key={item.product.id}
          style={{
            display: "flex",
            justifyContent: "space-between",
            padding: "5px 0",
            borderBottom: "1px solid var(--color-border-light)",
          }}
        >
          <span>{item.product.name} × {item.quantity}</span>
          <span>¥{(item.product.price * item.quantity).toLocaleString()}</span>
        </div>
      ))
    ) : (
      <p>カートに商品がありません。</p>
    )}

    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        marginTop: "15px",
        paddingTop: "10px",
        borderTop: "1px solid var(--color-border)",
      }}
    >
      <span>商品小計</span>
      <span>¥{subtotal.toLocaleString()}</span>
    </div>

    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        padding: "5px 0",
        color: fee > 0 ? "var(--color-error)" : "var(--color-text-secondary)",
      }}
    >
      <span>決済手数料</span>
      <span>
        {!selectedPayment
          ? "-"
          : fee > 0
            ? <span style={{ color: "var(--color-error)" }}>¥{fee.toLocaleString()}</span>
            : <span style={{ color: "var(--color-success)" }}>¥0（無料）</span>}
      </span>
    </div>

    {appliedCoupons.length > 0 && couponDiscount > 0 && (
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          padding: "5px 0",
          color: "var(--color-success)",
          fontWeight: "bold",
        }}
      >
        <span>クーポン割引（{appliedCoupons.map((c) => c.label).join("、")}）</span>
        <span>-¥{couponDiscount.toLocaleString()}</span>
      </div>
    )}

    {comboDiscount > 0 && (
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          padding: "5px 0",
          color: "var(--color-warning)",
          fontWeight: "bold",
        }}
      >
        <span>{comboDiscountLabel}</span>
        <span>-¥{comboDiscount.toLocaleString()}</span>
      </div>
    )}

    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        marginTop: "5px",
        paddingTop: "10px",
        borderTop: "2px solid var(--color-text)",
        fontWeight: "bold",
        fontSize: "18px",
      }}
    >
      <span>合計（税込）</span>
      <span>¥{grandTotal.toLocaleString()}</span>
    </div>
  </div>
);

export default OrderSummary;

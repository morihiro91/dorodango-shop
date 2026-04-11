import React from "react";
import type { Cart } from "../domain/cart";
import type { Money } from "../domain/money";
import * as M from "../domain/money";
import type { AppliedCoupons } from "../domain/discount";

type Props = {
  cart: Cart;
  subtotal: Money;
  fee: Money;
  selectedPayment: string;
  couponDiscount: Money;
  comboDiscount: Money;
  comboDiscountLabel: string | null;
  grandTotal: Money;
  appliedCoupons: AppliedCoupons;
};

const OrderSummary: React.FC<Props> = ({
  cart,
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

    {cart.items.length > 0 ? (
      cart.items.map((item) => (
        <div
          key={item.product.id}
          style={{
            display: "flex",
            justifyContent: "space-between",
            padding: "5px 0",
            borderBottom: "1px solid var(--color-border-light)",
          }}
        >
          <span>{item.product.name} × {item.quantity.value}</span>
          <span>{M.format(M.multiply(item.product.price, item.quantity.value))}</span>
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
      <span>{M.format(subtotal)}</span>
    </div>

    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        padding: "5px 0",
        color: M.isPositive(fee) ? "var(--color-error)" : "var(--color-text-secondary)",
      }}
    >
      <span>決済手数料</span>
      <span>
        {!selectedPayment
          ? "-"
          : M.isPositive(fee)
            ? <span style={{ color: "var(--color-error)" }}>{M.format(fee)}</span>
            : <span style={{ color: "var(--color-success)" }}>¥0（無料）</span>}
      </span>
    </div>

    {appliedCoupons.items.length > 0 && M.isPositive(couponDiscount) && (
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          padding: "5px 0",
          color: "var(--color-success)",
          fontWeight: "bold",
        }}
      >
        <span>クーポン割引（{appliedCoupons.items.map((c) => c.label).join("、")}）</span>
        <span>-{M.format(couponDiscount)}</span>
      </div>
    )}

    {M.isPositive(comboDiscount) && (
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
        <span>-{M.format(comboDiscount)}</span>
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
      <span>{M.format(grandTotal)}</span>
    </div>
  </div>
);

export default OrderSummary;

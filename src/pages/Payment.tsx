import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import type { AppliedCoupons } from "../domain/discount";
import { emptyCoupons, addCoupon, removeCouponAt, validateCoupon } from "../domain/discount";
import { createOrder } from "../domain/order";
import { couponRepository } from "../adapters/repositories";
import * as M from "../domain/money";
import { useCartSummary } from "../application/hooks/useCartSummary";
import LunchtimeSlotBanner from "../components/LunchtimeSlotBanner";
import PaymentMethodSelector from "../components/PaymentMethodSelector";
import CouponForm from "../components/CouponForm";
import OrderSummary from "../components/OrderSummary";

const Payment: React.FC = () => {
  const navigate = useNavigate();
  const { clearCart } = useCart();

  const [selectedPayment, setSelectedPayment] = useState("");
  const [isOrderCompleted, setIsOrderCompleted] = useState(false);
  const [appliedCoupons, setAppliedCoupons] = useState<AppliedCoupons>(emptyCoupons);

  const {
    cart, subtotal, fee, comboDiscount, comboLabel,
    couponDiscount, grandTotal, paymentMethodName,
  } = useCartSummary(selectedPayment, appliedCoupons);

  const handleConfirmOrder = () => {
    if (cart.items.length === 0) {
      alert("カートに商品が入っていません。");
      navigate("/");
      return;
    }
    if (!selectedPayment) {
      alert("決済方法を選択してください。");
      return;
    }

    let msg = "注文を確定しますか？\n\n";
    msg += `商品小計: ${M.format(subtotal)}\n`;
    if (M.isPositive(fee)) msg += `決済手数料: ${M.format(fee)}\n`;
    if (appliedCoupons.items.length > 0 && M.isPositive(couponDiscount)) {
      const names = appliedCoupons.items.map((c) => c.label).join("、");
      msg += `クーポン割引（${names}）: -${M.format(couponDiscount)}\n`;
    }
    if (M.isPositive(comboDiscount) && comboLabel) {
      msg += `${comboLabel}: -${M.format(comboDiscount)}\n`;
    }
    msg += `合計金額: ${M.format(grandTotal)}`;

    if (!window.confirm(msg)) return;

    const orderData = createOrder(cart, subtotal, selectedPayment, paymentMethodName);
    clearCart();
    setIsOrderCompleted(true);
    navigate("/order-detail", { state: orderData });
  };

  if (isOrderCompleted) {
    return (
      <div style={{ padding: "20px", maxWidth: "700px", margin: "0 auto" }}>
        <div
          style={{
            textAlign: "center", padding: "60px 20px",
            backgroundColor: "var(--color-success-bg)", borderRadius: "var(--radius-lg)",
            border: "1px solid var(--color-success)",
          }}
        >
          <div style={{ fontSize: "60px", marginBottom: "20px" }}>✅</div>
          <h1 style={{ color: "var(--color-success)", marginBottom: "15px" }}>ご注文ありがとうございます！</h1>
          <p style={{ fontSize: "16px", color: "var(--color-text-secondary)", marginBottom: "30px" }}>
            ご注文を受け付けました。<br />確認メールをお送りしますのでご確認ください。<br />（デモのため実際にはメールは送信されません）
          </p>
          <button onClick={() => navigate("/")} className="btn-primary">トップページに戻る</button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: "20px", maxWidth: "700px", margin: "0 auto" }}>
      <div className="page-header"><h1>決済方法の選択</h1></div>
      <LunchtimeSlotBanner />
      <PaymentMethodSelector selectedId={selectedPayment} onSelect={setSelectedPayment} />
      <CouponForm
        appliedCoupons={appliedCoupons}
        discountAmount={couponDiscount}
        onApply={(code) => {
          const result = validateCoupon(code, cart, appliedCoupons, couponRepository.findByCode);
          if (result.ok) setAppliedCoupons(addCoupon(appliedCoupons, result.coupon));
          return result;
        }}
        onRemove={(i) => setAppliedCoupons(removeCouponAt(appliedCoupons, i))}
      />
      <OrderSummary
        cart={cart}
        subtotal={subtotal} fee={fee} selectedPayment={selectedPayment}
        couponDiscount={couponDiscount} comboDiscount={comboDiscount}
        comboDiscountLabel={comboLabel} grandTotal={grandTotal}
        appliedCoupons={appliedCoupons}
      />
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: "20px" }}>
        <button onClick={() => navigate("/shipping")} className="btn-secondary">← お届け先に戻る</button>
        <button
          onClick={handleConfirmOrder} disabled={!selectedPayment} className="btn-accent"
          style={{ opacity: selectedPayment ? 1 : 0.5, cursor: selectedPayment ? "pointer" : "not-allowed" }}
        >
          注文を確定する
        </button>
      </div>
    </div>
  );
};

export default Payment;

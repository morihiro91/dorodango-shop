import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { AppliedCoupon } from "../data/coupons";
import { findPaymentMethod, getPaymentFee } from "../data/paymentMethods";
import { getCouponDiscount, getComboDiscount, getComboDiscountLabel, getGrandTotal } from "../utils/discount";
import LunchtimeSlotBanner from "../components/LunchtimeSlotBanner";
import PaymentMethodSelector from "../components/PaymentMethodSelector";
import CouponForm from "../components/CouponForm";
import OrderSummary from "../components/OrderSummary";

const Payment: React.FC = () => {
  const navigate = useNavigate();
  const { cartItems, getTotalPrice, clearCart } = useCart();

  const [selectedPayment, setSelectedPayment] = useState("");
  const [isOrderCompleted, setIsOrderCompleted] = useState(false);
  const [appliedCoupons, setAppliedCoupons] = useState<AppliedCoupon[]>([]);

  const subtotal = getTotalPrice() || 0;
  const fee = getPaymentFee(selectedPayment);
  const comboDiscount = getComboDiscount(cartItems);
  const comboLabel = getComboDiscountLabel(cartItems);
  const couponDiscountAmount = getCouponDiscount(appliedCoupons, subtotal, fee);
  const grandTotal = getGrandTotal(subtotal, fee, couponDiscountAmount, comboDiscount);

  const handleConfirmOrder = () => {
    if (!cartItems || cartItems.length === 0) {
      alert("カートに商品が入っていません。");
      navigate("/");
      return;
    }
    if (!selectedPayment) {
      alert("決済方法を選択してください。");
      return;
    }

    let confirmMessage = "注文を確定しますか？\n\n";
    confirmMessage += `商品小計: ¥${subtotal.toLocaleString()}\n`;
    if (fee > 0) {
      confirmMessage += `決済手数料: ¥${fee.toLocaleString()}\n`;
    }
    if (appliedCoupons.length > 0 && couponDiscountAmount > 0) {
      const couponNames = appliedCoupons.map((c) => c.label).join("、");
      confirmMessage += `クーポン割引（${couponNames}）: -¥${couponDiscountAmount.toLocaleString()}\n`;
    }
    if (comboDiscount > 0 && comboLabel) {
      confirmMessage += `${comboLabel}: -¥${comboDiscount.toLocaleString()}\n`;
    }
    confirmMessage += `合計金額: ¥${grandTotal.toLocaleString()}`;

    if (!window.confirm(confirmMessage)) return;

    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    const randomNum = Math.floor(Math.random() * 900000) + 100000;
    const orderNumber = `ORD-${year}${month}${day}-${randomNum}`;

    const hours = String(now.getHours()).padStart(2, "0");
    const minutes = String(now.getMinutes()).padStart(2, "0");
    const seconds = String(now.getSeconds()).padStart(2, "0");
    const orderDate = `${year}/${month}/${day} ${hours}:${minutes}:${seconds}`;

    const orderData = {
      orderNumber,
      orderDate,
      items: cartItems.map((item) => ({
        name: item.product?.name || "名称未設定",
        price: item.product?.price || 0,
        quantity: item.quantity || 0,
        image: item.product?.image || "",
      })),
      totalPrice: subtotal,
      paymentMethodId: selectedPayment,
      paymentMethodName: findPaymentMethod(selectedPayment)?.name ?? "不明",
    };

    clearCart();
    setIsOrderCompleted(true);
    navigate("/order-detail", { state: orderData });
  };

  if (isOrderCompleted) {
    return (
      <div style={{ padding: "20px", maxWidth: "700px", margin: "0 auto" }}>
        <div
          style={{
            textAlign: "center",
            padding: "60px 20px",
            backgroundColor: "var(--color-success-bg)",
            borderRadius: "var(--radius-lg)",
            border: "1px solid var(--color-success)",
          }}
        >
          <div style={{ fontSize: "60px", marginBottom: "20px" }}>✅</div>
          <h1 style={{ color: "var(--color-success)", marginBottom: "15px" }}>
            ご注文ありがとうございます！
          </h1>
          <p style={{ fontSize: "16px", color: "var(--color-text-secondary)", marginBottom: "30px" }}>
            ご注文を受け付けました。
            <br />
            確認メールをお送りしますのでご確認ください。
            <br />
            （デモのため実際にはメールは送信されません）
          </p>
          <button onClick={() => navigate("/")} className="btn-primary">
            トップページに戻る
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: "20px", maxWidth: "700px", margin: "0 auto" }}>
      <div className="page-header">
        <h1>決済方法の選択</h1>
      </div>

      <LunchtimeSlotBanner />

      <PaymentMethodSelector
        selectedId={selectedPayment}
        onSelect={setSelectedPayment}
      />

      <CouponForm
        cartItems={cartItems}
        appliedCoupons={appliedCoupons}
        discountAmount={couponDiscountAmount}
        onApply={(coupon) => setAppliedCoupons([...appliedCoupons, coupon])}
        onRemove={(i) => setAppliedCoupons(appliedCoupons.filter((_c, idx) => idx !== i))}
      />

      <OrderSummary
        cartItems={cartItems}
        subtotal={subtotal}
        fee={fee}
        selectedPayment={selectedPayment}
        couponDiscount={couponDiscountAmount}
        comboDiscount={comboDiscount}
        comboDiscountLabel={comboLabel}
        grandTotal={grandTotal}
        appliedCoupons={appliedCoupons}
      />

      <div style={{ display: "flex", justifyContent: "space-between", marginTop: "20px" }}>
        <button onClick={() => navigate("/shipping")} className="btn-secondary">
          ← お届け先に戻る
        </button>
        <button
          onClick={handleConfirmOrder}
          disabled={!selectedPayment}
          className="btn-accent"
          style={{
            opacity: selectedPayment ? 1 : 0.5,
            cursor: selectedPayment ? "pointer" : "not-allowed",
          }}
        >
          注文を確定する
        </button>
      </div>
    </div>
  );
};

export default Payment;

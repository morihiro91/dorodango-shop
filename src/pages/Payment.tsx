// ====================================
// 決済方法選択ページ
// 決済方法を選んで注文を確定する
// 実際の決済処理は行わない（デモ用）
// ====================================

import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { AppliedCoupon } from "../data/coupons";
import {
  validateCoupon,
  getCouponDiscount,
  getComboDiscount,
  getGrandTotal,
} from "../utils/discount";

// 決済方法の選択肢リスト
const paymentMethods = [
  {
    id: "credit_card",
    name: "クレジットカード",
    description: "VISA / Mastercard / JCB / American Express",
    icon: "💳",
    fee: 0,
  },
  {
    id: "convenience",
    name: "コンビニ払い",
    description: "セブンイレブン / ローソン / ファミリーマート",
    icon: "🏪",
    fee: 220,
  },
  {
    id: "bank_transfer",
    name: "銀行振込",
    description: "指定の口座にお振込みください（振込手数料はお客様負担）",
    icon: "🏦",
    fee: 440,
  },
  {
    id: "cash_on_delivery",
    name: "代金引換",
    description: "商品お届け時にお支払い",
    icon: "📦",
    fee: 330,
  },
];

// 決済方法選択ページのコンポーネント
const Payment: React.FC = () => {
  const navigate = useNavigate();
  const { cartItems, getTotalPrice, clearCart } = useCart();

  // ランチタイム演出用state
  const [isLunchTime, setIsLunchTime] = useState<boolean>(false);
  const [slotSpinning, setSlotSpinning] = useState<boolean>(true);
  const [slotDigits, setSlotDigits] = useState<string[]>(["?", "?", "?", "?"]);

  // ランチタイム判定（1分ごとに再チェック）
  useEffect(() => {
    const checkLunchTime = () => {
      const hour = new Date().getHours();
      setIsLunchTime(hour >= 12 && hour < 16);
    };
    checkLunchTime();
    const intervalId = setInterval(checkLunchTime, 60000);
    return () => clearInterval(intervalId);
  }, []);

  // スロット演出
  useEffect(() => {
    if (!isLunchTime) {
      setSlotSpinning(false);
      setSlotDigits(["?", "?", "?", "?"]);
      return;
    }

    setSlotSpinning(true);

    const spinInterval = setInterval(() => {
      setSlotDigits([
        String(Math.floor(Math.random() * 10)),
        String(Math.floor(Math.random() * 10)),
        String(Math.floor(Math.random() * 10)),
        String(Math.floor(Math.random() * 10)),
      ]);
    }, 50);

    const stop1 = setTimeout(() => {
      setSlotDigits((prev) => ["7", prev[1], prev[2], prev[3]]);
    }, 800);
    const stop2 = setTimeout(() => {
      setSlotDigits((prev) => ["7", "7", prev[2], prev[3]]);
    }, 1400);
    const stop3 = setTimeout(() => {
      setSlotDigits((prev) => ["7", "7", "7", prev[3]]);
    }, 2000);
    const stop4 = setTimeout(() => {
      clearInterval(spinInterval);
      setSlotDigits(["7", "7", "7", "7"]);
      setSlotSpinning(false);
    }, 2800);

    return () => {
      clearInterval(spinInterval);
      clearTimeout(stop1);
      clearTimeout(stop2);
      clearTimeout(stop3);
      clearTimeout(stop4);
    };
  }, [isLunchTime]);

  const [selectedPayment, setSelectedPayment] = useState<string>("");
  const [isOrderCompleted, setIsOrderCompleted] = useState<boolean>(false);
  const [couponCode, setCouponCode] = useState<string>("");
  const [appliedCoupons, setAppliedCoupons] = useState<AppliedCoupon[]>([]);
  const [couponError, setCouponError] = useState<string>("");
  const [couponSuccess, setCouponSuccess] = useState<string>("");

  // 選択中の決済手数料を取得する
  const getSelectedPaymentFee = (): number => {
    return paymentMethods.find((m) => m.id === selectedPayment)?.fee ?? 0;
  };

  // 各種割引額の算出
  const subtotal = getTotalPrice() || 0;
  const fee = getSelectedPaymentFee();
  const comboDiscount = getComboDiscount(cartItems);
  const couponDiscountAmount = getCouponDiscount(appliedCoupons, subtotal, fee);
  const grandTotal = getGrandTotal(subtotal, fee, couponDiscountAmount, comboDiscount);

  // クーポン適用ハンドラー
  const handleApplyCoupon = () => {
    const trimmedCode = couponCode.trim();
    if (!trimmedCode) {
      setCouponError("クーポンコードを入力してください。");
      setCouponSuccess("");
      return;
    }

    const result = validateCoupon(trimmedCode, cartItems, appliedCoupons);
    if (!result.ok) {
      setCouponError(result.error);
      setCouponSuccess("");
      return;
    }

    setAppliedCoupons([...appliedCoupons, result.coupon]);
    setCouponCode("");
    setCouponError("");
    setCouponSuccess(`クーポン「${result.coupon.label}」を適用しました！`);
  };

  // クーポン解除ハンドラー（インデックス指定で1枚ずつ解除）
  const handleRemoveCoupon = (indexToRemove: number) => {
    setAppliedCoupons(appliedCoupons.filter((_c, i) => i !== indexToRemove));
    setCouponError("");
    setCouponSuccess("");
  };

  // 決済方法選択ハンドラー
  const handleSelectPayment = (paymentId: string) => {
    setSelectedPayment(paymentId);
  };

  // 注文確定ハンドラー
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

    // 確認ダイアログ
    let confirmMessage = "注文を確定しますか？\n\n";
    confirmMessage += `商品小計: ¥${subtotal.toLocaleString()}\n`;
    if (fee > 0) {
      confirmMessage += `決済手数料: ¥${fee.toLocaleString()}\n`;
    }
    if (appliedCoupons.length > 0 && couponDiscountAmount > 0) {
      const couponNames = appliedCoupons.map((c) => c.label).join("、");
      confirmMessage += `クーポン割引（${couponNames}）: -¥${couponDiscountAmount.toLocaleString()}\n`;
    }
    if (comboDiscount > 0) {
      confirmMessage += `セット割引（Tシャツ＋ジーンズ）: -¥${comboDiscount.toLocaleString()}\n`;
    }
    confirmMessage += `合計金額: ¥${grandTotal.toLocaleString()}`;

    if (!window.confirm(confirmMessage)) return;

    console.log("注文が確定されました");
    console.log("決済方法: " + selectedPayment);
    console.log("合計金額: " + subtotal);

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

    const paymentMethodName =
      paymentMethods.find((m) => m.id === selectedPayment)?.name ?? "不明";

    const orderItems = cartItems.map((item) => ({
      name: item.product?.name || "名称未設定",
      price: item.product?.price || 0,
      quantity: item.quantity || 0,
      image: item.product?.image || "",
    }));

    const orderData = {
      orderNumber,
      orderDate,
      items: orderItems,
      totalPrice: subtotal,
      paymentMethodId: selectedPayment,
      paymentMethodName,
    };

    clearCart();
    setIsOrderCompleted(true);
    navigate("/order-detail", { state: orderData });
  };

  const handleBackToShipping = () => navigate("/shipping");
  const handleBackToTop = () => navigate("/");

  // 注文完了後の画面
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
          <button onClick={handleBackToTop} className="btn-primary">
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

      {/* ランチタイム限定クーポンのバナー演出 */}
      {isLunchTime && (
        <>
          <style>{`
            @keyframes lunchtime-rainbow {
              0% { background-position: 0% 50%; }
              50% { background-position: 100% 50%; }
              100% { background-position: 0% 50%; }
            }
            @keyframes lunchtime-flash {
              0% { opacity: 1; }
              25% { opacity: 0.4; }
              50% { opacity: 1; }
              75% { opacity: 0.6; }
              100% { opacity: 1; }
            }
            @keyframes lunchtime-bounce {
              0%, 100% { transform: translateY(0px); }
              25% { transform: translateY(-8px); }
              50% { transform: translateY(0px); }
              75% { transform: translateY(-4px); }
            }
            @keyframes lunchtime-glow {
              0% { box-shadow: 0 0 10px #ff0000, 0 0 20px #ff6600; }
              25% { box-shadow: 0 0 15px #ffff00, 0 0 30px #ff9900; }
              50% { box-shadow: 0 0 20px #00ff00, 0 0 40px #00ffff; }
              75% { box-shadow: 0 0 15px #0066ff, 0 0 30px #ff00ff; }
              100% { box-shadow: 0 0 10px #ff0000, 0 0 20px #ff6600; }
            }
            @keyframes lunchtime-shake {
              0%, 100% { transform: translateX(0); }
              10% { transform: translateX(-3px) rotate(-1deg); }
              20% { transform: translateX(3px) rotate(1deg); }
              30% { transform: translateX(-3px) rotate(-1deg); }
              40% { transform: translateX(3px) rotate(1deg); }
              50% { transform: translateX(-2px); }
              60% { transform: translateX(2px); }
              70% { transform: translateX(-1px); }
              80% { transform: translateX(1px); }
              90% { transform: translateX(0); }
            }
            @keyframes lunchtime-scale-pulse {
              0%, 100% { transform: scale(1); }
              50% { transform: scale(1.05); }
            }
            @keyframes lunchtime-digit-glow {
              0%, 100% { text-shadow: 0 0 10px #fff, 0 0 20px #ff0, 0 0 30px #ff0, 0 0 40px #ff6600; }
              50% { text-shadow: 0 0 20px #fff, 0 0 40px #ff0, 0 0 60px #ff0, 0 0 80px #ff0000; }
            }
            @keyframes lunchtime-star-spin {
              0% { transform: rotate(0deg) scale(1); }
              50% { transform: rotate(180deg) scale(1.3); }
              100% { transform: rotate(360deg) scale(1); }
            }
          `}</style>

          <div
            style={{
              marginBottom: "25px",
              padding: "20px",
              borderRadius: "12px",
              background: "linear-gradient(270deg, #ff0000, #ff6600, #ffcc00, #33cc33, #0099ff, #6633ff, #ff0066, #ff0000)",
              backgroundSize: "600% 600%",
              animation: "lunchtime-rainbow 3s ease infinite, lunchtime-glow 2s ease infinite, lunchtime-scale-pulse 2s ease infinite",
              position: "relative" as const,
              overflow: "hidden",
            }}
          >
            {/* キラキラエフェクト */}
            {[
              { emoji: "✨", top: "5px", left: "15px", size: "20px", duration: "1.5s" },
              { emoji: "🌟", top: "10px", right: "20px", size: "18px", duration: "2s" },
              { emoji: "⭐", bottom: "8px", left: "40px", size: "16px", duration: "1.8s" },
              { emoji: "💫", bottom: "5px", right: "50px", size: "22px", duration: "1.2s" },
              { emoji: "✨", top: "50%", left: "5px", size: "14px", duration: "2.5s" },
              { emoji: "🎰", top: "30%", right: "5px", size: "14px", duration: "1.7s" },
            ].map((star, i) => (
              <div
                key={i}
                style={{
                  position: "absolute" as const,
                  top: star.top,
                  left: (star as any).left,
                  right: (star as any).right,
                  bottom: (star as any).bottom,
                  fontSize: star.size,
                  animation: `lunchtime-star-spin ${star.duration} linear infinite`,
                }}
              >
                {star.emoji}
              </div>
            ))}

            <div style={{ textAlign: "center", animation: "lunchtime-shake 0.8s ease infinite" }}>
              <div
                style={{
                  fontSize: "14px",
                  color: "#fff",
                  fontWeight: "bold",
                  textShadow: "2px 2px 4px rgba(0,0,0,0.8)",
                  letterSpacing: "4px",
                  marginBottom: "5px",
                  animation: "lunchtime-flash 0.5s ease infinite",
                }}
              >
                🔥🔥🔥 激アツタイム突入 🔥🔥🔥
              </div>
              <div
                style={{
                  fontSize: "12px",
                  color: "#ffff00",
                  fontWeight: "bold",
                  textShadow: "1px 1px 3px rgba(0,0,0,0.8)",
                  marginBottom: "10px",
                }}
              >
                ⏰ ランチタイム限定（12:00〜16:00）⏰
              </div>
            </div>

            {/* スロット演出 */}
            <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: "8px", marginBottom: "10px" }}>
              {slotDigits.map((digit, index) => {
                const isStopped = digit === "7";
                return (
                  <div
                    key={index}
                    style={{
                      width: "60px",
                      height: "70px",
                      backgroundColor: isStopped ? "#1a0000" : "#222",
                      border: isStopped ? "3px solid #ffd700" : "3px solid #555",
                      borderRadius: "var(--radius-md)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "40px",
                      fontWeight: "bold",
                      color: isStopped ? "#ff0000" : "#aaa",
                      fontFamily: "monospace",
                      textShadow: isStopped ? "0 0 10px #ff0, 0 0 20px #ff6600, 0 0 30px #ff0000" : "none",
                      animation: isStopped ? "lunchtime-digit-glow 1s ease infinite" : "none",
                      transition: "all 0.3s ease",
                    }}
                  >
                    {digit || "?"}
                  </div>
                );
              })}
            </div>

            {/* 揃った後のメッセージ */}
            {!slotSpinning && slotDigits.every((d) => d === "7") && (
              <div style={{ textAlign: "center", animation: "lunchtime-bounce 0.6s ease infinite" }}>
                <div
                  style={{
                    fontSize: "22px",
                    fontWeight: "bold",
                    color: "#fff",
                    textShadow: "0 0 10px #ff0, 0 0 20px #ff0, 0 0 30px #ff6600, 0 0 40px #ff0000, 3px 3px 0px #000",
                    marginBottom: "6px",
                    letterSpacing: "3px",
                    animation: "lunchtime-flash 0.3s ease infinite",
                  }}
                >
                  🎉 大当たり！！！ 🎉
                </div>
                <div
                  style={{
                    fontSize: "15px",
                    color: "#ffff00",
                    fontWeight: "bold",
                    textShadow: "2px 2px 4px rgba(0,0,0,0.9)",
                    lineHeight: "1.6",
                  }}
                >
                  クーポンコード「<span
                    style={{
                      fontSize: "20px",
                      color: "#ff0",
                      letterSpacing: "4px",
                      textDecoration: "underline",
                      animation: "lunchtime-flash 0.4s ease infinite",
                    }}
                  >
                    7777
                  </span>」を入力で
                  <br />
                  <span
                    style={{
                      fontSize: "18px",
                      color: "#fff",
                      background: "rgba(255,0,0,0.7)",
                      padding: "2px 10px",
                      borderRadius: "4px",
                    }}
                  >
                    💰 決済手数料が無料！！💰
                  </span>
                </div>
              </div>
            )}

            {/* スロット回転中のメッセージ */}
            {slotSpinning && (
              <div
                style={{
                  textAlign: "center",
                  fontSize: "16px",
                  color: "#fff",
                  fontWeight: "bold",
                  textShadow: "2px 2px 4px rgba(0,0,0,0.8)",
                  animation: "lunchtime-flash 0.3s ease infinite",
                }}
              >
                リーチ...！！
              </div>
            )}
          </div>
        </>
      )}

      {/* 決済方法の選択肢 */}
      <div style={{ marginBottom: "30px" }}>
        {paymentMethods.map((method) => {
          const isSelected = selectedPayment === method.id;
          return (
            <div
              key={method.id}
              onClick={() => handleSelectPayment(method.id)}
              style={{
                padding: "20px",
                marginBottom: "10px",
                border: isSelected
                  ? "2px solid var(--color-primary)"
                  : "1px solid var(--color-border)",
                borderRadius: "var(--radius-md)",
                backgroundColor: isSelected ? "var(--color-primary-bg)" : "var(--color-bg-card)",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: "15px",
                transition: "all var(--transition-normal)",
                boxShadow: "var(--shadow-sm)",
              }}
            >
              <span style={{ fontSize: "30px" }}>{method.icon}</span>
              <div style={{ flex: 1 }}>
                <h3 style={{ margin: "0 0 5px 0" }}>{method.name}</h3>
                <p style={{ margin: 0, color: "var(--color-text-secondary)", fontSize: "14px" }}>
                  {method.description}
                </p>
                <p
                  style={{
                    margin: "4px 0 0 0",
                    fontSize: "13px",
                    fontWeight: "bold",
                    color: method.fee > 0 ? "var(--color-text-muted)" : "var(--color-success)",
                  }}
                >
                  {method.fee > 0 ? `手数料: ¥${method.fee.toLocaleString()}` : "手数料: 無料"}
                </p>
              </div>
              <div
                style={{
                  width: "24px",
                  height: "24px",
                  borderRadius: "50%",
                  border: isSelected
                    ? "2px solid var(--color-primary)"
                    : "2px solid var(--color-border)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transition: "all var(--transition-fast)",
                }}
              >
                {isSelected && (
                  <div
                    style={{
                      width: "14px",
                      height: "14px",
                      borderRadius: "50%",
                      backgroundColor: "var(--color-primary)",
                    }}
                  />
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* クーポンコード入力セクション */}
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

        {/* 適用済みクーポン一覧 */}
        {appliedCoupons.length > 0 && (
          <div style={{ marginBottom: "12px" }}>
            {appliedCoupons.map((coupon, couponIndex) => (
              <div
                key={coupon.code + "-" + couponIndex}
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
                  onClick={() => handleRemoveCoupon(couponIndex)}
                  className="btn-danger"
                  style={{ borderRadius: "var(--radius-full)" }}
                >
                  解除
                </button>
              </div>
            ))}
            <div style={{ fontSize: "14px", color: "var(--color-error)", fontWeight: "bold", marginTop: "4px" }}>
              合計割引: -¥{couponDiscountAmount.toLocaleString()}
            </div>
          </div>
        )}

        {/* クーポンコード入力フォーム */}
        <div>
          <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
            <input
              type="text"
              value={couponCode}
              onChange={(e) => {
                setCouponCode(e.target.value);
                setCouponError("");
                setCouponSuccess("");
              }}
              placeholder={
                appliedCoupons.length > 0
                  ? "別のクーポンコードを追加"
                  : "クーポンコードを入力"
              }
              className={"input-field" + (couponError ? " input-field-error" : "")}
              style={{ flex: 1 }}
            />
            <button
              onClick={handleApplyCoupon}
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

          {couponError && (
            <p style={{ color: "var(--color-error)", fontSize: "13px", marginTop: "8px", marginBottom: "0" }}>
              {couponError}
            </p>
          )}
          {couponSuccess && (
            <p style={{ color: "var(--color-success)", fontSize: "13px", marginTop: "8px", marginBottom: "0" }}>
              {couponSuccess}
            </p>
          )}
        </div>
      </div>

      {/* 注文内容のサマリー */}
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

        {/* 商品小計 */}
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

        {/* 決済手数料 */}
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

        {/* クーポン割引 */}
        {appliedCoupons.length > 0 && couponDiscountAmount > 0 && (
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
            <span>-¥{couponDiscountAmount.toLocaleString()}</span>
          </div>
        )}

        {/* セット割引 */}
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
            <span>セット割引（Tシャツ＋ジーンズ）</span>
            <span>-¥{comboDiscount.toLocaleString()}</span>
          </div>
        )}

        {/* 総合計 */}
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

      {/* ボタン群 */}
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: "20px" }}>
        <button onClick={handleBackToShipping} className="btn-secondary">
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

import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";

type ShippingInfo = {
  lastName: string;
  firstName: string;
  postalCode: string;
  prefecture: string;
  city: string;
  address: string;
  phone: string;
  email: string;
};

const Shipping: React.FC = () => {
  const navigate = useNavigate();
  const { cartItems, getTotalPrice } = useCart();

  // 1万円以上でネコポス・宅急便の送料無料
  const totalPrice = getTotalPrice() || 0;
  const isFreeShippingEligible = totalPrice >= 10000;

  const [shippingInfo, setShippingInfo] = useState<ShippingInfo>({
    lastName: "山田",
    firstName: "太郎",
    postalCode: "100-0001",
    prefecture: "東京都",
    city: "千代田区",
    address: "千代田1-1-1 テストマンション 101号室",
    phone: "090-1234-5678",
    email: "yamada.taro@example.com",
  });

  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [selectedShippingMethod, setSelectedShippingMethod] = useState<string>("takkyubin");

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    if (!name) return;

    setShippingInfo({ ...shippingInfo, [name]: value });

    if (errors[name]) {
      const newErrors = { ...errors };
      delete newErrors[name];
      setErrors(newErrors);
    }
  };

  const validateForm = (): boolean => {
    const newErrors: { [key: string]: string } = {};

    if (!shippingInfo.lastName?.trim()) newErrors.lastName = "姓を入力してください";
    if (!shippingInfo.firstName?.trim()) newErrors.firstName = "名を入力してください";
    if (!shippingInfo.postalCode?.trim()) newErrors.postalCode = "郵便番号を入力してください";
    if (!shippingInfo.prefecture?.trim()) newErrors.prefecture = "都道府県を選択してください";
    if (!shippingInfo.city?.trim()) newErrors.city = "市区町村を入力してください";
    if (!shippingInfo.address?.trim()) newErrors.address = "番地・建物名を入力してください";
    if (!shippingInfo.phone?.trim()) newErrors.phone = "電話番号を入力してください";
    if (!shippingInfo.email?.trim()) newErrors.email = "メールアドレスを入力してください";
    if (!selectedShippingMethod) newErrors.shippingMethod = "配送方法を選択してください";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!cartItems || cartItems.length === 0) {
      alert("カートに商品が入っていません。");
      navigate("/");
      return;
    }

    if (validateForm()) {
      navigate("/payment");
    }
  };

  const handleBackToCart = () => navigate("/cart");

  const handleSelectShippingMethod = (methodId: string) => {
    if (!methodId) return;
    setSelectedShippingMethod(methodId);

    if (errors.shippingMethod) {
      const newErrors = { ...errors };
      delete newErrors.shippingMethod;
      setErrors(newErrors);
    }
  };

  const shippingMethods = [
    {
      id: "nekopos",
      name: "ネコポス",
      description: "ポストに届くから受け取り不要。小さい荷物に最適。A4サイズ・厚さ3cm以内。",
      price: 385,
      deliveryDays: "1〜2日",
      icon: "🐱",
    },
    {
      id: "takkyubin",
      name: "宅急便",
      description: "対面でのお届け。日時指定が可能です。",
      price: 930,
      deliveryDays: "1〜2日",
      icon: "🚚",
    },
    {
      id: "takkyubin_compact",
      name: "宅急便コンパクト",
      description: "専用BOXで届く宅急便。小〜中サイズの荷物に。",
      price: 610,
      deliveryDays: "1〜2日",
      icon: "📦",
    },
    {
      id: "yu_packet",
      name: "ゆうパケット",
      description: "郵便受けに届く配送方法。厚さ3cm以内・1kg以内。",
      price: 250,
      deliveryDays: "2〜3日",
      icon: "📮",
    },
    {
      id: "yu_pack",
      name: "ゆうパック",
      description: "日本郵便の宅配便。大きい荷物にも対応。日時指定OK。",
      price: 870,
      deliveryDays: "1〜3日",
      icon: "📫",
    },
    {
      id: "click_post",
      name: "クリックポスト",
      description: "全国一律料金でポスト投函。追跡番号付き。長辺34cm以内・厚さ3cm以内。",
      price: 185,
      deliveryDays: "2〜4日",
      icon: "✉️",
    },
    {
      id: "sagawa_express",
      name: "佐川急便",
      description: "飛脚宅配便。大型の荷物にも対応可能。",
      price: 990,
      deliveryDays: "1〜3日",
      icon: "🏃",
    },
  ];

  const prefectures = [
    "北海道", "青森県", "岩手県", "宮城県", "秋田県", "山形県", "福島県",
    "茨城県", "栃木県", "群馬県", "埼玉県", "千葉県", "東京都", "神奈川県",
    "新潟県", "富山県", "石川県", "福井県", "山梨県", "長野県", "岐阜県",
    "静岡県", "愛知県", "三重県", "滋賀県", "京都府", "大阪府", "兵庫県",
    "奈良県", "和歌山県", "鳥取県", "島根県", "岡山県", "広島県", "山口県",
    "徳島県", "香川県", "愛媛県", "高知県", "福岡県", "佐賀県", "長崎県",
    "熊本県", "大分県", "宮崎県", "鹿児島県", "沖縄県",
  ];

  return (
    <div style={{ padding: "20px", maxWidth: "700px", margin: "0 auto" }}>
      <div className="page-header">
        <h1>お届け先情報</h1>
      </div>

      <form onSubmit={handleSubmit}>
        <div style={{ display: "flex", gap: "15px", marginBottom: "20px" }}>
          <div style={{ flex: 1 }}>
            <label className="form-label">
              姓 <span className="form-label-required">*</span>
            </label>
            <input
              type="text"
              name="lastName"
              value={shippingInfo.lastName || ""}
              onChange={handleChange}
              placeholder="山田"
              className={errors.lastName ? "input-field input-field-error" : "input-field"}
            />
            {errors.lastName && <p className="form-error">{errors.lastName}</p>}
          </div>

          <div style={{ flex: 1 }}>
            <label className="form-label">
              名 <span className="form-label-required">*</span>
            </label>
            <input
              type="text"
              name="firstName"
              value={shippingInfo.firstName || ""}
              onChange={handleChange}
              placeholder="太郎"
              className={errors.firstName ? "input-field input-field-error" : "input-field"}
            />
            {errors.firstName && <p className="form-error">{errors.firstName}</p>}
          </div>
        </div>

        <div style={{ marginBottom: "20px" }}>
          <label className="form-label">
            郵便番号 <span className="form-label-required">*</span>
          </label>
          <input
            type="text"
            name="postalCode"
            value={shippingInfo.postalCode || ""}
            onChange={handleChange}
            placeholder="123-4567"
            className={errors.postalCode ? "input-field input-field-error" : "input-field"}
            style={{ maxWidth: "200px" }}
          />
          {errors.postalCode && <p className="form-error">{errors.postalCode}</p>}
        </div>

        <div style={{ marginBottom: "20px" }}>
          <label className="form-label">
            都道府県 <span className="form-label-required">*</span>
          </label>
          <select
            name="prefecture"
            value={shippingInfo.prefecture || ""}
            onChange={handleChange}
            className={errors.prefecture ? "input-field input-field-error" : "input-field"}
            style={{ maxWidth: "250px" }}
          >
            <option value="">選択してください</option>
            {prefectures && prefectures.length > 0 ? (
              prefectures.map((pref) => (
                <option key={pref} value={pref}>
                  {pref}
                </option>
              ))
            ) : (
              <option value="">選択肢がありません</option>
            )}
          </select>
          {errors.prefecture && <p className="form-error">{errors.prefecture}</p>}
        </div>

        <div style={{ marginBottom: "20px" }}>
          <label className="form-label">
            市区町村 <span className="form-label-required">*</span>
          </label>
          <input
            type="text"
            name="city"
            value={shippingInfo.city || ""}
            onChange={handleChange}
            placeholder="渋谷区"
            className={errors.city ? "input-field input-field-error" : "input-field"}
          />
          {errors.city && <p className="form-error">{errors.city}</p>}
        </div>

        <div style={{ marginBottom: "20px" }}>
          <label className="form-label">
            番地・建物名 <span className="form-label-required">*</span>
          </label>
          <input
            type="text"
            name="address"
            value={shippingInfo.address || ""}
            onChange={handleChange}
            placeholder="1-2-3 ○○ビル 101号室"
            className={errors.address ? "input-field input-field-error" : "input-field"}
          />
          {errors.address && <p className="form-error">{errors.address}</p>}
        </div>

        <div style={{ marginBottom: "20px" }}>
          <label className="form-label">
            電話番号 <span className="form-label-required">*</span>
          </label>
          <input
            type="tel"
            name="phone"
            value={shippingInfo.phone || ""}
            onChange={handleChange}
            placeholder="090-1234-5678"
            className={errors.phone ? "input-field input-field-error" : "input-field"}
            style={{ maxWidth: "300px" }}
          />
          {errors.phone && <p className="form-error">{errors.phone}</p>}
        </div>

        <div style={{ marginBottom: "30px" }}>
          <label className="form-label">
            メールアドレス <span className="form-label-required">*</span>
          </label>
          <input
            type="email"
            name="email"
            value={shippingInfo.email || ""}
            onChange={handleChange}
            placeholder="example@mail.com"
            className={errors.email ? "input-field input-field-error" : "input-field"}
          />
          {errors.email && <p className="form-error">{errors.email}</p>}
        </div>

        <div style={{ marginBottom: "30px" }}>
          <h2 style={{ borderBottom: "1px solid var(--color-border)", paddingBottom: "10px", fontWeight: 700, color: "var(--color-text)" }}>
            配送方法 <span style={{ color: "var(--color-error)", fontSize: "14px" }}>*</span>
          </h2>

          {isFreeShippingEligible && (
            <div
              style={{
                padding: "10px 15px",
                marginBottom: "12px",
                backgroundColor: "var(--color-success-bg)",
                borderRadius: "6px",
                border: "1px solid var(--color-success)",
                fontSize: "14px",
                color: "var(--color-success)",
              }}
            >
              ご購入金額が¥{totalPrice.toLocaleString()}のため、ネコポス・宅急便の送料が無料になります！
            </div>
          )}

          {shippingMethods.map((method) => {
              const isSelected = selectedShippingMethod === method.id;
              const isFreeShipping =
                isFreeShippingEligible &&
                (method.id === "nekopos" || method.id === "takkyubin");

              return (
                <div
                  key={method.id}
                  onClick={() => handleSelectShippingMethod(method.id)}
                  style={{
                    padding: "15px",
                    marginBottom: "8px",
                    border: isSelected
                      ? "3px solid var(--color-primary)"
                      : "1px solid var(--color-border)",
                    borderRadius: "var(--radius-md)",
                    backgroundColor: isSelected ? "var(--color-primary-bg)" : "#fff",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                  }}
                >
                  <div
                    style={{
                      width: "22px",
                      height: "22px",
                      borderRadius: "50%",
                      border: isSelected
                        ? "2px solid var(--color-primary)"
                        : "2px solid var(--color-border)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    {isSelected && (
                      <div
                        style={{
                          width: "12px",
                          height: "12px",
                          borderRadius: "50%",
                          backgroundColor: "var(--color-primary)",
                        }}
                      />
                    )}
                  </div>

                  <span style={{ fontSize: "24px", flexShrink: 0 }}>
                    {method.icon || "📦"}
                  </span>

                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: "bold", fontSize: "16px" }}>
                      {method.name || "不明な配送方法"}
                      {isFreeShipping && (
                        <span
                          style={{
                            marginLeft: "8px",
                            padding: "2px 8px",
                            backgroundColor: "var(--color-error)",
                            color: "white",
                            borderRadius: "var(--radius-sm)",
                            fontSize: "11px",
                            verticalAlign: "middle",
                          }}
                        >
                          送料無料
                        </span>
                      )}
                    </div>

                    <div style={{ color: "var(--color-text-secondary)", fontSize: "13px", marginTop: "3px" }}>
                      {method.description || ""}
                    </div>

                    <div style={{ color: "var(--color-text-muted)", fontSize: "12px", marginTop: "2px" }}>
                      お届け目安: {method.deliveryDays || "不明"}
                    </div>
                  </div>

                  {isFreeShipping ? (
                    <div
                      style={{
                        fontWeight: "bold",
                        whiteSpace: "nowrap",
                        flexShrink: 0,
                        textAlign: "right",
                      }}
                    >
                      <div
                        style={{
                          fontSize: "12px",
                          color: "var(--color-text-muted)",
                          textDecoration: "line-through",
                        }}
                      >
                        ¥{method.price !== undefined && method.price !== null
                          ? method.price.toLocaleString()
                          : "---"}
                      </div>
                      <div style={{ fontSize: "16px", color: "var(--color-success)" }}>
                        無料
                      </div>
                    </div>
                  ) : (
                    <div
                      style={{
                        fontWeight: "bold",
                        fontSize: "16px",
                        color: "var(--color-primary)",
                        whiteSpace: "nowrap",
                        flexShrink: 0,
                      }}
                    >
                      ¥{method.price !== undefined && method.price !== null
                        ? method.price.toLocaleString()
                        : "---"}
                    </div>
                  )}
                </div>
              );
            })}

          {errors.shippingMethod && (
            <p className="form-error">{errors.shippingMethod}</p>
          )}
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            marginTop: "20px",
          }}
        >
          <button
            type="button"
            onClick={handleBackToCart}
            className="btn-secondary"
          >
            ← カートに戻る
          </button>

          <button
            type="submit"
            className="btn-accent"
          >
            決済方法の選択へ →
          </button>
        </div>
      </form>
    </div>
  );
};

export default Shipping;

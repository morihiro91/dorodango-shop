// ====================================
// お届け先情報入力ページ
// お届け先の住所や名前を入力するフォーム
// ====================================

import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";

// お届け先情報の型定義
type ShippingInfo = {
  // お名前（姓）
  lastName: string;
  // お名前（名）
  firstName: string;
  // 郵便番号
  postalCode: string;
  // 都道府県
  prefecture: string;
  // 市区町村
  city: string;
  // 番地・建物名
  address: string;
  // 電話番号
  phone: string;
  // メールアドレス
  email: string;
};

// お届け先入力ページのコンポーネント
const Shipping: React.FC = () => {
  // ページ遷移用のフック
  const navigate = useNavigate();

  // カートの情報を取得する（カートが空なら戻す用）
  const { cartItems } = useCart();

  // フォームの入力値を管理するstate
  // 初期値は全部空文字にしておく
  const [shippingInfo, setShippingInfo] = useState<ShippingInfo>({
    lastName: "",
    firstName: "",
    postalCode: "",
    prefecture: "",
    city: "",
    address: "",
    phone: "",
    email: "",
  });

  // バリデーションエラーのメッセージを管理するstate
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  // 入力値が変更されたときのハンドラー
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    // イベントからnameとvalueを取り出す
    const fieldName = e.target.name;
    const fieldValue = e.target.value;

    // 念のためnameが存在するかチェック（フォールバック）
    if (!fieldName) {
      console.log("フィールド名が取得できませんでした");
      return;
    }

    // stateを更新する
    setShippingInfo({
      ...shippingInfo,
      [fieldName]: fieldValue || "", // 値がundefinedの場合は空文字にする（フォールバック）
    });

    // エラーメッセージをクリアする
    if (errors[fieldName]) {
      const newErrors = { ...errors };
      delete newErrors[fieldName];
      setErrors(newErrors);
    }
  };

  // フォームのバリデーションを行う関数
  const validateForm = (): boolean => {
    // エラーを格納するオブジェクト
    const newErrors: { [key: string]: string } = {};

    // 姓のチェック
    if (!shippingInfo.lastName || shippingInfo.lastName.trim() === "") {
      newErrors.lastName = "姓を入力してください";
    }

    // 名のチェック
    if (!shippingInfo.firstName || shippingInfo.firstName.trim() === "") {
      newErrors.firstName = "名を入力してください";
    }

    // 郵便番号のチェック
    if (!shippingInfo.postalCode || shippingInfo.postalCode.trim() === "") {
      newErrors.postalCode = "郵便番号を入力してください";
    }

    // 都道府県のチェック
    if (!shippingInfo.prefecture || shippingInfo.prefecture.trim() === "") {
      newErrors.prefecture = "都道府県を選択してください";
    }

    // 市区町村のチェック
    if (!shippingInfo.city || shippingInfo.city.trim() === "") {
      newErrors.city = "市区町村を入力してください";
    }

    // 番地のチェック
    if (!shippingInfo.address || shippingInfo.address.trim() === "") {
      newErrors.address = "番地・建物名を入力してください";
    }

    // 電話番号のチェック
    if (!shippingInfo.phone || shippingInfo.phone.trim() === "") {
      newErrors.phone = "電話番号を入力してください";
    }

    // メールアドレスのチェック
    if (!shippingInfo.email || shippingInfo.email.trim() === "") {
      newErrors.email = "メールアドレスを入力してください";
    }

    // エラーをstateにセットする
    setErrors(newErrors);

    // エラーが0個ならtrue（バリデーションOK）
    const errorCount = Object.keys(newErrors).length;
    if (errorCount === 0) {
      return true;
    } else {
      return false;
    }
  };

  // フォーム送信時のハンドラー
  const handleSubmit = (e: React.FormEvent) => {
    // ページのリロードを防ぐ
    e.preventDefault();

    // カートが空の場合は先に進めない（フォールバック）
    if (!cartItems || cartItems.length === 0) {
      alert("カートに商品が入っていません。");
      navigate("/");
      return;
    }

    // バリデーションを実行する
    const isValid = validateForm();

    if (isValid) {
      // バリデーションOKの場合、決済方法選択ページに進む
      navigate("/payment");
    } else {
      // バリデーションNGの場合、何もしない（エラーが表示される）
      console.log("バリデーションエラーがあります");
    }
  };

  // カートに戻るハンドラー
  const handleBackToCart = () => {
    navigate("/cart");
  };

  // 都道府県の選択肢リスト
  const prefectures = [
    "北海道", "青森県", "岩手県", "宮城県", "秋田県", "山形県", "福島県",
    "茨城県", "栃木県", "群馬県", "埼玉県", "千葉県", "東京都", "神奈川県",
    "新潟県", "富山県", "石川県", "福井県", "山梨県", "長野県", "岐阜県",
    "静岡県", "愛知県", "三重県", "滋賀県", "京都府", "大阪府", "兵庫県",
    "奈良県", "和歌山県", "鳥取県", "島根県", "岡山県", "広島県", "山口県",
    "徳島県", "香川県", "愛媛県", "高知県", "福岡県", "佐賀県", "長崎県",
    "熊本県", "大分県", "宮崎県", "鹿児島県", "沖縄県",
  ];

  // 入力フィールドの共通スタイル
  const inputStyle: React.CSSProperties = {
    width: "100%",
    padding: "10px",
    border: "1px solid #ccc",
    borderRadius: "4px",
    fontSize: "16px",
    boxSizing: "border-box",
  };

  // エラーがあるフィールドのスタイル
  const inputErrorStyle: React.CSSProperties = {
    ...inputStyle,
    border: "2px solid #e74c3c",
  };

  // エラーメッセージのスタイル
  const errorStyle: React.CSSProperties = {
    color: "#e74c3c",
    fontSize: "13px",
    marginTop: "4px",
  };

  return (
    <div style={{ padding: "20px", maxWidth: "700px", margin: "0 auto" }}>
      {/* ページのヘッダー部分 */}
      <div
        style={{
          marginBottom: "30px",
          borderBottom: "2px solid #333",
          paddingBottom: "15px",
        }}
      >
        <h1>📦 お届け先情報</h1>
      </div>

      {/* フォーム */}
      <form onSubmit={handleSubmit}>
        {/* お名前（姓・名） */}
        <div style={{ display: "flex", gap: "15px", marginBottom: "20px" }}>
          {/* 姓 */}
          <div style={{ flex: 1 }}>
            <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}>
              姓 <span style={{ color: "red" }}>*</span>
            </label>
            <input
              type="text"
              name="lastName"
              value={shippingInfo.lastName || ""} // undefinedの場合は空文字（フォールバック）
              onChange={handleChange}
              placeholder="山田"
              style={errors.lastName ? inputErrorStyle : inputStyle}
            />
            {/* エラーメッセージ */}
            {errors.lastName && <p style={errorStyle}>{errors.lastName}</p>}
          </div>

          {/* 名 */}
          <div style={{ flex: 1 }}>
            <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}>
              名 <span style={{ color: "red" }}>*</span>
            </label>
            <input
              type="text"
              name="firstName"
              value={shippingInfo.firstName || ""} // undefinedの場合は空文字（フォールバック）
              onChange={handleChange}
              placeholder="太郎"
              style={errors.firstName ? inputErrorStyle : inputStyle}
            />
            {/* エラーメッセージ */}
            {errors.firstName && <p style={errorStyle}>{errors.firstName}</p>}
          </div>
        </div>

        {/* 郵便番号 */}
        <div style={{ marginBottom: "20px" }}>
          <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}>
            郵便番号 <span style={{ color: "red" }}>*</span>
          </label>
          <input
            type="text"
            name="postalCode"
            value={shippingInfo.postalCode || ""} // undefinedの場合は空文字（フォールバック）
            onChange={handleChange}
            placeholder="123-4567"
            style={{
              ...(errors.postalCode ? inputErrorStyle : inputStyle),
              maxWidth: "200px",
            }}
          />
          {/* エラーメッセージ */}
          {errors.postalCode && <p style={errorStyle}>{errors.postalCode}</p>}
        </div>

        {/* 都道府県 */}
        <div style={{ marginBottom: "20px" }}>
          <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}>
            都道府県 <span style={{ color: "red" }}>*</span>
          </label>
          <select
            name="prefecture"
            value={shippingInfo.prefecture || ""} // undefinedの場合は空文字（フォールバック）
            onChange={handleChange}
            style={{
              ...(errors.prefecture ? inputErrorStyle : inputStyle),
              maxWidth: "250px",
            }}
          >
            <option value="">選択してください</option>
            {/* 都道府県の選択肢をループで表示する */}
            {prefectures && prefectures.length > 0 ? (
              prefectures.map((pref) => (
                <option key={pref} value={pref}>
                  {pref}
                </option>
              ))
            ) : (
              // 都道府県リストが空の場合（フォールバック）
              <option value="">選択肢がありません</option>
            )}
          </select>
          {/* エラーメッセージ */}
          {errors.prefecture && <p style={errorStyle}>{errors.prefecture}</p>}
        </div>

        {/* 市区町村 */}
        <div style={{ marginBottom: "20px" }}>
          <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}>
            市区町村 <span style={{ color: "red" }}>*</span>
          </label>
          <input
            type="text"
            name="city"
            value={shippingInfo.city || ""} // undefinedの場合は空文字（フォールバック）
            onChange={handleChange}
            placeholder="渋谷区"
            style={errors.city ? inputErrorStyle : inputStyle}
          />
          {/* エラーメッセージ */}
          {errors.city && <p style={errorStyle}>{errors.city}</p>}
        </div>

        {/* 番地・建物名 */}
        <div style={{ marginBottom: "20px" }}>
          <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}>
            番地・建物名 <span style={{ color: "red" }}>*</span>
          </label>
          <input
            type="text"
            name="address"
            value={shippingInfo.address || ""} // undefinedの場合は空文字（フォールバック）
            onChange={handleChange}
            placeholder="1-2-3 ○○ビル 101号室"
            style={errors.address ? inputErrorStyle : inputStyle}
          />
          {/* エラーメッセージ */}
          {errors.address && <p style={errorStyle}>{errors.address}</p>}
        </div>

        {/* 電話番号 */}
        <div style={{ marginBottom: "20px" }}>
          <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}>
            電話番号 <span style={{ color: "red" }}>*</span>
          </label>
          <input
            type="tel"
            name="phone"
            value={shippingInfo.phone || ""} // undefinedの場合は空文字（フォールバック）
            onChange={handleChange}
            placeholder="090-1234-5678"
            style={{
              ...(errors.phone ? inputErrorStyle : inputStyle),
              maxWidth: "300px",
            }}
          />
          {/* エラーメッセージ */}
          {errors.phone && <p style={errorStyle}>{errors.phone}</p>}
        </div>

        {/* メールアドレス */}
        <div style={{ marginBottom: "30px" }}>
          <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}>
            メールアドレス <span style={{ color: "red" }}>*</span>
          </label>
          <input
            type="email"
            name="email"
            value={shippingInfo.email || ""} // undefinedの場合は空文字（フォールバック）
            onChange={handleChange}
            placeholder="example@mail.com"
            style={errors.email ? inputErrorStyle : inputStyle}
          />
          {/* エラーメッセージ */}
          {errors.email && <p style={errorStyle}>{errors.email}</p>}
        </div>

        {/* ボタン群 */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            marginTop: "20px",
          }}
        >
          {/* カートに戻るボタン */}
          <button
            type="button"
            onClick={handleBackToCart}
            style={{
              padding: "12px 30px",
              backgroundColor: "#95a5a6",
              color: "white",
              border: "none",
              borderRadius: "5px",
              cursor: "pointer",
              fontSize: "16px",
            }}
          >
            ← カートに戻る
          </button>

          {/* 次へ進むボタン */}
          <button
            type="submit"
            style={{
              padding: "12px 30px",
              backgroundColor: "#ff6600",
              color: "white",
              border: "none",
              borderRadius: "5px",
              cursor: "pointer",
              fontSize: "16px",
            }}
          >
            決済方法の選択へ →
          </button>
        </div>
      </form>
    </div>
  );
};

// コンポーネントをエクスポートする
export default Shipping;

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

  // カートの情報を取得する（カートが空なら戻す用、合計金額も送料無料判定に使う）
  const { cartItems, getTotalPrice } = useCart();

  // 購入金額が1万円以上かどうかを判定する
  // 1万円以上の場合、ネコポスと宅急便の送料が無料になる
  const totalPrice = getTotalPrice() || 0;
  const isFreeShippingEligible = totalPrice >= 10000;

  // フォームの入力値を管理するstate
  // 検証用にデフォルト値を入れておく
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

  // バリデーションエラーのメッセージを管理するstate
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  // 選択された配送方法を管理するstate
  // 検証用にデフォルトで宅急便を選択しておく
  const [selectedShippingMethod, setSelectedShippingMethod] = useState<string>("takkyubin");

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

    // 配送方法のチェック
    if (!selectedShippingMethod || selectedShippingMethod === "") {
      newErrors.shippingMethod = "配送方法を選択してください";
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

  // 配送方法が選択されたときのハンドラー
  const handleSelectShippingMethod = (methodId: string) => {
    // 念のためmethodIdが存在するかチェック（フォールバック）
    if (!methodId) {
      console.log("配送方法のIDが取得できませんでした");
      return;
    }
    setSelectedShippingMethod(methodId);

    // エラーメッセージをクリアする
    if (errors.shippingMethod) {
      const newErrors = { ...errors };
      delete newErrors.shippingMethod;
      setErrors(newErrors);
    }
  };

  // 配送方法の選択肢リスト
  // 各配送方法のID、名前、説明、送料、お届け日数を定義する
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

  return (
    <div style={{ padding: "20px", maxWidth: "700px", margin: "0 auto" }}>
      {/* ページのヘッダー部分 - 余白とフォントウェイトだけのクリーンなスタイル */}
      <div
        style={{
          marginBottom: "30px",
        }}
      >
        {/* h1からemojiを削除してクリーンな見た目にする */}
        <h1 style={{ fontWeight: 700 }}>お届け先情報</h1>
      </div>

      {/* フォーム */}
      <form onSubmit={handleSubmit}>
        {/* お名前（姓・名） */}
        <div style={{ display: "flex", gap: "15px", marginBottom: "20px" }}>
          {/* 姓 */}
          <div style={{ flex: 1 }}>
            {/* ラベル - CSS変数でテキスト色とフォントウェイトを指定する */}
            <label style={{ display: "block", marginBottom: "5px", fontWeight: 600, color: "var(--color-text)" }}>
              姓 <span style={{ color: "var(--color-error)" }}>*</span>
            </label>
            {/* 入力フィールド - classNameでスタイルを適用する */}
            <input
              type="text"
              name="lastName"
              value={shippingInfo.lastName || ""} // undefinedの場合は空文字（フォールバック）
              onChange={handleChange}
              placeholder="山田"
              className={errors.lastName ? "input-field input-field-error" : "input-field"}
              style={{ boxSizing: "border-box" }}
            />
            {/* エラーメッセージ - CSS変数でエラー色を指定する */}
            {errors.lastName && <p style={{ color: "var(--color-error)", fontSize: "13px", marginTop: "4px" }}>{errors.lastName}</p>}
          </div>

          {/* 名 */}
          <div style={{ flex: 1 }}>
            {/* ラベル - CSS変数でテキスト色とフォントウェイトを指定する */}
            <label style={{ display: "block", marginBottom: "5px", fontWeight: 600, color: "var(--color-text)" }}>
              名 <span style={{ color: "var(--color-error)" }}>*</span>
            </label>
            {/* 入力フィールド - classNameでスタイルを適用する */}
            <input
              type="text"
              name="firstName"
              value={shippingInfo.firstName || ""} // undefinedの場合は空文字（フォールバック）
              onChange={handleChange}
              placeholder="太郎"
              className={errors.firstName ? "input-field input-field-error" : "input-field"}
              style={{ boxSizing: "border-box" }}
            />
            {/* エラーメッセージ - CSS変数でエラー色を指定する */}
            {errors.firstName && <p style={{ color: "var(--color-error)", fontSize: "13px", marginTop: "4px" }}>{errors.firstName}</p>}
          </div>
        </div>

        {/* 郵便番号 */}
        <div style={{ marginBottom: "20px" }}>
          {/* ラベル - CSS変数でテキスト色とフォントウェイトを指定する */}
          <label style={{ display: "block", marginBottom: "5px", fontWeight: 600, color: "var(--color-text)" }}>
            郵便番号 <span style={{ color: "var(--color-error)" }}>*</span>
          </label>
          {/* 入力フィールド - classNameでスタイルを適用する、maxWidthはインラインで上書きする */}
          <input
            type="text"
            name="postalCode"
            value={shippingInfo.postalCode || ""} // undefinedの場合は空文字（フォールバック）
            onChange={handleChange}
            placeholder="123-4567"
            className={errors.postalCode ? "input-field input-field-error" : "input-field"}
            style={{ boxSizing: "border-box", maxWidth: "200px" }}
          />
          {/* エラーメッセージ - CSS変数でエラー色を指定する */}
          {errors.postalCode && <p style={{ color: "var(--color-error)", fontSize: "13px", marginTop: "4px" }}>{errors.postalCode}</p>}
        </div>

        {/* 都道府県 */}
        <div style={{ marginBottom: "20px" }}>
          {/* ラベル - CSS変数でテキスト色とフォントウェイトを指定する */}
          <label style={{ display: "block", marginBottom: "5px", fontWeight: 600, color: "var(--color-text)" }}>
            都道府県 <span style={{ color: "var(--color-error)" }}>*</span>
          </label>
          {/* セレクトボックス - classNameでinput-fieldスタイルを適用する */}
          <select
            name="prefecture"
            value={shippingInfo.prefecture || ""} // undefinedの場合は空文字（フォールバック）
            onChange={handleChange}
            className={errors.prefecture ? "input-field input-field-error" : "input-field"}
            style={{ boxSizing: "border-box", maxWidth: "250px" }}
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
          {/* エラーメッセージ - CSS変数でエラー色を指定する */}
          {errors.prefecture && <p style={{ color: "var(--color-error)", fontSize: "13px", marginTop: "4px" }}>{errors.prefecture}</p>}
        </div>

        {/* 市区町村 */}
        <div style={{ marginBottom: "20px" }}>
          {/* ラベル - CSS変数でテキスト色とフォントウェイトを指定する */}
          <label style={{ display: "block", marginBottom: "5px", fontWeight: 600, color: "var(--color-text)" }}>
            市区町村 <span style={{ color: "var(--color-error)" }}>*</span>
          </label>
          {/* 入力フィールド - classNameでスタイルを適用する */}
          <input
            type="text"
            name="city"
            value={shippingInfo.city || ""} // undefinedの場合は空文字（フォールバック）
            onChange={handleChange}
            placeholder="渋谷区"
            className={errors.city ? "input-field input-field-error" : "input-field"}
            style={{ boxSizing: "border-box" }}
          />
          {/* エラーメッセージ - CSS変数でエラー色を指定する */}
          {errors.city && <p style={{ color: "var(--color-error)", fontSize: "13px", marginTop: "4px" }}>{errors.city}</p>}
        </div>

        {/* 番地・建物名 */}
        <div style={{ marginBottom: "20px" }}>
          {/* ラベル - CSS変数でテキスト色とフォントウェイトを指定する */}
          <label style={{ display: "block", marginBottom: "5px", fontWeight: 600, color: "var(--color-text)" }}>
            番地・建物名 <span style={{ color: "var(--color-error)" }}>*</span>
          </label>
          {/* 入力フィールド - classNameでスタイルを適用する */}
          <input
            type="text"
            name="address"
            value={shippingInfo.address || ""} // undefinedの場合は空文字（フォールバック）
            onChange={handleChange}
            placeholder="1-2-3 ○○ビル 101号室"
            className={errors.address ? "input-field input-field-error" : "input-field"}
            style={{ boxSizing: "border-box" }}
          />
          {/* エラーメッセージ - CSS変数でエラー色を指定する */}
          {errors.address && <p style={{ color: "var(--color-error)", fontSize: "13px", marginTop: "4px" }}>{errors.address}</p>}
        </div>

        {/* 電話番号 */}
        <div style={{ marginBottom: "20px" }}>
          {/* ラベル - CSS変数でテキスト色とフォントウェイトを指定する */}
          <label style={{ display: "block", marginBottom: "5px", fontWeight: 600, color: "var(--color-text)" }}>
            電話番号 <span style={{ color: "var(--color-error)" }}>*</span>
          </label>
          {/* 入力フィールド - classNameでスタイルを適用する、maxWidthはインラインで上書きする */}
          <input
            type="tel"
            name="phone"
            value={shippingInfo.phone || ""} // undefinedの場合は空文字（フォールバック）
            onChange={handleChange}
            placeholder="090-1234-5678"
            className={errors.phone ? "input-field input-field-error" : "input-field"}
            style={{ boxSizing: "border-box", maxWidth: "300px" }}
          />
          {/* エラーメッセージ - CSS変数でエラー色を指定する */}
          {errors.phone && <p style={{ color: "var(--color-error)", fontSize: "13px", marginTop: "4px" }}>{errors.phone}</p>}
        </div>

        {/* メールアドレス */}
        <div style={{ marginBottom: "30px" }}>
          {/* ラベル - CSS変数でテキスト色とフォントウェイトを指定する */}
          <label style={{ display: "block", marginBottom: "5px", fontWeight: 600, color: "var(--color-text)" }}>
            メールアドレス <span style={{ color: "var(--color-error)" }}>*</span>
          </label>
          {/* 入力フィールド - classNameでスタイルを適用する */}
          <input
            type="email"
            name="email"
            value={shippingInfo.email || ""} // undefinedの場合は空文字（フォールバック）
            onChange={handleChange}
            placeholder="example@mail.com"
            className={errors.email ? "input-field input-field-error" : "input-field"}
            style={{ boxSizing: "border-box" }}
          />
          {/* エラーメッセージ - CSS変数でエラー色を指定する */}
          {errors.email && <p style={{ color: "var(--color-error)", fontSize: "13px", marginTop: "4px" }}>{errors.email}</p>}
        </div>

        {/* 配送方法の選択 */}
        <div style={{ marginBottom: "30px" }}>
          {/* セクション見出し - emojiを削除、CSS変数でスタイルを指定する */}
          <h2 style={{ borderBottom: "1px solid var(--color-border)", paddingBottom: "10px", fontWeight: 700, color: "var(--color-text)" }}>
            配送方法 <span style={{ color: "var(--color-error)", fontSize: "14px" }}>*</span>
          </h2>

          {/* 1万円以上の場合、送料無料の案内を表示する */}
          {/* 送料無料バナー - CSS変数でsuccessカラーを使う */}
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

          {/* 配送方法の選択肢を表示する */}
          {shippingMethods && shippingMethods.length > 0 ? (
            // 配送方法の選択肢がある場合
            shippingMethods.map((method) => {
              // 念のためnullチェック（フォールバック）
              if (!method || !method.id) {
                return null;
              }

              // この配送方法が選択されているかどうか
              const isSelected = selectedShippingMethod === method.id;

              // 送料無料の対象かどうか判定する
              // 購入金額が1万円以上で、ネコポスまたは宅急便の場合は送料無料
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
                    // 選択状態ではprimaryカラー、未選択ではborderカラーを使う
                    border: isSelected
                      ? "3px solid var(--color-primary)"
                      : "1px solid var(--color-border)",
                    // CSS変数のradius-mdで角丸を指定する
                    borderRadius: "var(--radius-md)",
                    // 選択状態ではprimary-bgカラーを使う
                    backgroundColor: isSelected ? "var(--color-primary-bg)" : "#fff",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                  }}
                >
                  {/* 選択マーク（ラジオボタン風） - CSS変数でprimaryカラーを使う */}
                  <div
                    style={{
                      width: "22px",
                      height: "22px",
                      borderRadius: "50%",
                      border: isSelected
                        ? "2px solid var(--color-primary)"
                        : "2px solid #ccc",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    {/* ラジオボタンの内側の丸 - primaryカラーを使う */}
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

                  {/* アイコン */}
                  <span style={{ fontSize: "24px", flexShrink: 0 }}>
                    {method.icon || "📦"}
                  </span>

                  {/* 配送方法の情報 */}
                  <div style={{ flex: 1 }}>
                    {/* 配送方法名 */}
                    <div style={{ fontWeight: "bold", fontSize: "16px" }}>
                      {method.name || "不明な配送方法"}
                      {/* 送料無料の場合はバッジを表示する */}
                      {isFreeShipping && (
                        <span
                          style={{
                            marginLeft: "8px",
                            padding: "2px 8px",
                            backgroundColor: "#e74c3c",
                            color: "white",
                            borderRadius: "4px",
                            fontSize: "11px",
                            verticalAlign: "middle",
                          }}
                        >
                          送料無料
                        </span>
                      )}
                    </div>

                    {/* 説明文 */}
                    <div style={{ color: "#666", fontSize: "13px", marginTop: "3px" }}>
                      {method.description || ""}
                    </div>

                    {/* お届け日数 */}
                    <div style={{ color: "#888", fontSize: "12px", marginTop: "2px" }}>
                      お届け目安: {method.deliveryDays || "不明"}
                    </div>
                  </div>

                  {/* 送料 */}
                  {isFreeShipping ? (
                    // 送料無料の場合は元の価格に取り消し線を付けて「無料」と表示する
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
                          color: "#999",
                          textDecoration: "line-through",
                        }}
                      >
                        ¥{method.price !== undefined && method.price !== null
                          ? method.price.toLocaleString()
                          : "---"}
                      </div>
                      {/* 「無料」テキスト - CSS変数でsuccessカラーを使う */}
                      <div style={{ fontSize: "16px", color: "var(--color-success)" }}>
                        無料
                      </div>
                    </div>
                  ) : (
                    // 通常の送料表示 - CSS変数でprimaryカラーを使う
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
            })
          ) : (
            // 配送方法の選択肢がない場合（フォールバック）
            <p>利用可能な配送方法がありません。</p>
          )}

          {/* 配送方法のエラーメッセージ - CSS変数でエラー色を指定する */}
          {errors.shippingMethod && (
            <p style={{ color: "var(--color-error)", fontSize: "13px", marginTop: "4px" }}>{errors.shippingMethod}</p>
          )}
        </div>

        {/* ボタン群 */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            marginTop: "20px",
          }}
        >
          {/* カートに戻るボタン - btn-secondaryクラスを使う */}
          <button
            type="button"
            onClick={handleBackToCart}
            className="btn-secondary"
          >
            ← カートに戻る
          </button>

          {/* 次へ進むボタン - btn-accentクラスを使う */}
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

// コンポーネントをエクスポートする
export default Shipping;

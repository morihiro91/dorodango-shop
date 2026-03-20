// ====================================
// 商品一覧ページ
// すべての商品を表示して、カートに追加できるようにする
// ====================================

import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import products from "../data/products";
import { useCart } from "../context/CartContext";

// 商品一覧ページのコンポーネント
const ProductList: React.FC = () => {
  // カートの操作用フック
  const { addToCart, cartItems } = useCart();

  // ページ遷移用のフック
  const navigate = useNavigate();

  // 各商品の「現在見ている人数」を管理するstate
  // 商品IDをキーにして、閲覧人数を値として持つオブジェクト
  // デモ用なのでランダムな値を生成して定期的に変動させる
  const [viewerCounts, setViewerCounts] = useState<{ [productId: number]: number }>({});

  // 初回のランダム値生成が済んだかどうかのフラグ
  // useEffectの初回実行を判定するために使う
  const isInitialized = useRef<boolean>(false);

  // 閲覧人数をランダムに生成・更新するuseEffect
  useEffect(() => {
    // 閲覧人数のランダム値を生成する関数
    // 各商品ごとにランダムな人数を設定する
    const generateViewerCounts = () => {
      // 商品データが存在しない場合は何もしない（フォールバック）
      if (!products || products.length === 0) {
        return;
      }

      // 新しい閲覧人数のオブジェクトを作る
      const newCounts: { [productId: number]: number } = {};

      for (let i = 0; i < products.length; i++) {
        const product = products[i];
        // 念のためnullチェック（フォールバック）
        if (!product || !product.id) {
          continue;
        }

        if (!isInitialized.current) {
          // 初回は1〜30人の範囲でランダムに設定する
          newCounts[product.id] = Math.floor(Math.random() * 30) + 1;
        } else {
          // 2回目以降は前回の値から-3〜+3の範囲で変動させる
          // 前回の値が取得できない場合は5人にする（フォールバック）
          const previousCount = viewerCounts[product.id] || 5;

          // -3〜+3のランダムな変動値を生成する
          const change = Math.floor(Math.random() * 7) - 3;

          // 新しい人数を計算する
          let newCount = previousCount + change;

          // 人数が1未満にならないようにする（フォールバック）
          if (newCount < 1) {
            newCount = 1;
          }

          // 人数が50を超えないようにする（フォールバック）
          if (newCount > 50) {
            newCount = 50;
          }

          newCounts[product.id] = newCount;
        }
      }

      // stateを更新する
      setViewerCounts(newCounts);

      // 初回生成が完了したことをフラグに記録する
      isInitialized.current = true;
    };

    // 初回の閲覧人数を生成する
    generateViewerCounts();

    // 5秒ごとに閲覧人数を変動させる（リアルタイム感を演出するため）
    const intervalId = setInterval(generateViewerCounts, 5000);

    // クリーンアップ（コンポーネントがアンマウントされたらインターバルを解除する）
    return () => {
      clearInterval(intervalId);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // クーポンポップアップの表示・非表示を管理するstate
  // trueの場合はポップアップを表示する
  const [showCouponPopup, setShowCouponPopup] = useState<boolean>(false);

  // クーポンポップアップを開くハンドラー
  const handleOpenCouponPopup = () => {
    setShowCouponPopup(true);
  };

  // クーポンポップアップを閉じるハンドラー
  const handleCloseCouponPopup = () => {
    setShowCouponPopup(false);
  };

  // 利用可能なクーポン一覧データ
  // 決済画面で使えるクーポンの情報をまとめて表示する
  const availableCoupons = [
    {
      code: "0000",
      name: "100円引きクーポン",
      description: "ご注文金額から100円割引されます。",
      condition: "他の割引クーポン（1111, 2222）とは併用不可",
      icon: "🏷️",
      color: "#3498db",
    },
    {
      code: "1111",
      name: "全額無料クーポン",
      description: "ご注文金額＋決済手数料がすべて無料になります。",
      condition: "他の割引クーポン（0000, 2222）とは併用不可",
      icon: "🎁",
      color: "#e74c3c",
    },
    {
      code: "2222",
      name: "10%OFFクーポン",
      description: "商品合計金額から10%割引されます。",
      condition: "他の割引クーポン（0000, 1111）とは併用不可",
      icon: "💎",
      color: "#9b59b6",
    },
    {
      code: "3333",
      name: "デニムジーンズ1,000円引き",
      description: "デニムジーンズ1つにつき1,000円割引されます。複数枚使用可能。",
      condition: "カートにデニムジーンズが必要",
      icon: "👖",
      color: "#2980b9",
    },
    {
      code: "5555",
      name: "小物・アクセサリー 400円OFF",
      description: "トートバッグ、キャップ、ネクタイ、ソックスが対象。",
      condition: "対象商品の合計が2,400円以上で利用可能",
      icon: "👜",
      color: "#e67e22",
    },
    {
      code: "6666",
      name: "ウェア・シューズ 2,000円OFF",
      description: "Tシャツ、ジーンズ、スニーカー、セーターが対象。",
      condition: "対象商品の合計が14,000円以上で利用可能",
      icon: "👟",
      color: "#27ae60",
    },
    {
      code: "7777",
      name: "ランチタイム限定 決済手数料無料",
      description: "決済手数料が全額無料になります。",
      condition: "12:00〜16:00の時間帯のみ利用可能",
      icon: "🎰",
      color: "#f39c12",
    },
  ];

  // 検索キーワードを管理するstate
  // 初期値は空文字（何も入力されていない状態）
  const [searchKeyword, setSearchKeyword] = useState<string>("");

  // 検索キーワードが変更されたときのハンドラー
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // 念のためイベントが取得できるかチェック（フォールバック）
    if (!e || !e.target) {
      console.log("検索イベントが取得できませんでした");
      return;
    }
    // 入力された値をstateにセットする（undefinedの場合は空文字にする）
    setSearchKeyword(e.target.value || "");
  };

  // 検索キーワードをクリアするハンドラー
  const handleClearSearch = () => {
    setSearchKeyword("");
  };

  // 検索キーワードで商品をフィルタリングする
  // 商品名と説明文の両方を検索対象にする
  const filteredProducts = (() => {
    // 商品データが存在しない場合は空配列を返す（フォールバック）
    if (!products || products.length === 0) {
      return [];
    }

    // 検索キーワードが空の場合は全商品を返す
    if (!searchKeyword || searchKeyword.trim() === "") {
      return products;
    }

    // キーワードを小文字に変換する（大文字小文字を区別しない検索にする）
    const keyword = searchKeyword.trim().toLowerCase();

    // 商品名または説明文にキーワードが含まれている商品だけを返す
    const results = products.filter((product) => {
      // 念のため商品データが存在するかチェック（フォールバック）
      if (!product) {
        return false;
      }

      // 商品名にキーワードが含まれているかチェック
      const nameMatch = product.name
        ? product.name.toLowerCase().includes(keyword)
        : false;

      // 説明文にキーワードが含まれているかチェック
      const descriptionMatch = product.description
        ? product.description.toLowerCase().includes(keyword)
        : false;

      // どちらかに含まれていればtrue
      return nameMatch || descriptionMatch;
    });

    return results;
  })();

  // カートに商品を追加するハンドラー
  const handleAddToCart = (productId: number) => {
    // 商品データから該当する商品を探す
    const product = products.find((p) => p.id === productId);

    // 商品が見つからない場合は何もしない（フォールバック）
    if (!product) {
      console.log("商品が見つかりませんでした。ID: " + productId);
      return;
    }

    // カートに追加する
    addToCart(product);

    // セット割引のおすすめメッセージを組み立てる
    // プレミアムTシャツ（ID:1）を追加した場合 → ジーンズがカートにないならおすすめ
    // デニムジーンズ（ID:2）を追加した場合 → Tシャツがカートにないならおすすめ
    let comboMessage = "";

    if (product.id === 1) {
      // Tシャツを追加した → ジーンズがカートに入っているか確認する
      const hasJeans = cartItems.find((item) => {
        if (!item || !item.product) {
          return false;
        }
        return item.product.id === 2;
      });
      if (!hasJeans) {
        comboMessage = "\n\n💡 デニムジーンズも一緒に購入するとセット割引で500円引き！";
      }
    } else if (product.id === 2) {
      // ジーンズを追加した → Tシャツがカートに入っているか確認する
      const hasTshirt = cartItems.find((item) => {
        if (!item || !item.product) {
          return false;
        }
        return item.product.id === 1;
      });
      if (!hasTshirt) {
        comboMessage = "\n\n💡 プレミアムTシャツも一緒に購入するとセット割引で500円引き！";
      }
    }

    // 追加できたことをアラートで知らせる（おすすめメッセージがあれば一緒に表示する）
    alert(product.name + " をカートに追加しました！" + comboMessage);
  };

  // 商品明細ページに遷移するハンドラー
  const handleGoToDetail = (productId: number) => {
    navigate("/product/" + productId);
  };

  return (
    <div style={{ padding: "20px", maxWidth: "1200px", margin: "0 auto" }}>
      {/* ページのヘッダー部分 */}
      {/* page-headerクラスを使ってモダンなスタイルにする */}
      <div
        className="page-header"
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <h1>商品一覧</h1>

        {/* ヘッダー右側のボタン群 */}
        <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
          {/* クーポン一覧ボタン */}
          {/* navbar-btnとnavbar-btn-couponクラスでモダンなグラデーションスタイルにする */}
          <button
            onClick={handleOpenCouponPopup}
            className="navbar-btn navbar-btn-coupon"
          >
            🎫 クーポン一覧
          </button>
        </div>
      </div>

      {/* 検索バー */}
      {/* 影をつけてモダンな見た目にする */}
      <div
        style={{
          marginBottom: "20px",
          display: "flex",
          alignItems: "center",
          gap: "10px",
          boxShadow: "var(--shadow-md)",
          borderRadius: "var(--radius-md)",
          padding: "4px",
          backgroundColor: "var(--color-bg-card)",
        }}
      >
        {/* 検索アイコンと入力フィールド */}
        <div
          style={{
            flex: 1,
            position: "relative",
          }}
        >
          {/* 検索入力フィールド */}
          {/* input-fieldクラスを使ってモダンなスタイルにする */}
          <input
            type="text"
            value={searchKeyword || ""} // undefinedの場合は空文字にする（フォールバック）
            onChange={handleSearchChange}
            placeholder="商品名や説明文で検索..."
            className="input-field"
            style={{
              paddingRight: searchKeyword ? "40px" : "16px",
              border: "none",
              boxShadow: "none",
            }}
          />

          {/* クリアボタン（キーワードが入力されている場合のみ表示する） */}
          {searchKeyword && searchKeyword.length > 0 && (
            <button
              onClick={handleClearSearch}
              style={{
                position: "absolute",
                right: "10px",
                top: "50%",
                transform: "translateY(-50%)",
                background: "none",
                border: "none",
                fontSize: "18px",
                cursor: "pointer",
                color: "var(--color-text-muted)",
                padding: "5px",
              }}
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* 検索結果の件数を表示する */}
      {searchKeyword && searchKeyword.trim() !== "" && (
        <p style={{ marginBottom: "15px", color: "var(--color-text-secondary)" }}>
          「{searchKeyword}」の検索結果: {filteredProducts ? filteredProducts.length : 0}件
        </p>
      )}

      {/* 商品一覧のグリッド表示 */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
          gap: "20px",
        }}
      >
        {/* 商品データをループして1つずつ表示する */}
        {filteredProducts && filteredProducts.length > 0 ? (
          // 商品がある場合
          filteredProducts.map((product) => {
            return (
              <div
                key={product.id}
                // cardクラスを使ってモダンなカードスタイルにする
                className="card"
                style={{
                  padding: "15px",
                  overflow: "hidden",
                }}
              >
                {/* 現在見ている人数の表示 */}
                {/* 商品IDに対応する閲覧人数を取得して表示する */}
                {/* CSS変数の色を使ってモダンな見た目にする */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "5px",
                    marginBottom: "8px",
                    padding: "4px 8px",
                    backgroundColor:
                      // 閲覧人数が多い場合は色を変える（フォールバック付き）
                      (viewerCounts[product.id] || 0) >= 20
                        ? "var(--color-error-bg)" // 20人以上は赤っぽい背景（人気！）
                        : (viewerCounts[product.id] || 0) >= 10
                          ? "var(--color-warning-bg)" // 10人以上はオレンジっぽい背景
                          : "var(--color-success-bg)", // 10人未満は緑っぽい背景
                    borderRadius: "var(--radius-sm)",
                    fontSize: "12px",
                    color:
                      (viewerCounts[product.id] || 0) >= 20
                        ? "var(--color-error)"
                        : (viewerCounts[product.id] || 0) >= 10
                          ? "var(--color-warning)"
                          : "var(--color-success)",
                    fontWeight: "bold",
                  }}
                >
                  {/* 目のアイコン */}
                  <span>👀</span>

                  {/* 閲覧人数のテキスト */}
                  <span>
                    現在 {viewerCounts[product.id] !== undefined && viewerCounts[product.id] !== null
                      ? viewerCounts[product.id]
                      : "---"} 人が閲覧中
                  </span>

                  {/* 20人以上の場合は「人気！」のバッジを表示する */}
                  {(viewerCounts[product.id] || 0) >= 20 && (
                    <span
                      style={{
                        marginLeft: "4px",
                        padding: "1px 6px",
                        backgroundColor: "var(--color-error)",
                        color: "#fff",
                        borderRadius: "var(--radius-full)",
                        fontSize: "10px",
                      }}
                    >
                      人気！
                    </span>
                  )}
                </div>

                {/* 商品画像（クリックで明細ページに遷移する） */}
                <img
                  src={product.image || "https://placehold.co/300x300?text=No+Image"}
                  alt={product.name || "商品画像"}
                  onClick={() => handleGoToDetail(product.id)}
                  style={{
                    width: "100%",
                    height: "200px",
                    objectFit: "cover",
                    borderRadius: "var(--radius-md)",
                    cursor: "pointer",
                  }}
                />

                {/* 商品名（クリックで明細ページに遷移する） */}
                {/* ホバー時にvar(--color-primary)の色になるようにする */}
                <h3
                  onClick={() => handleGoToDetail(product.id)}
                  style={{
                    marginTop: "10px",
                    marginBottom: "5px",
                    cursor: "pointer",
                    color: "var(--color-primary)",
                    transition: "color var(--transition-fast)",
                  }}
                >
                  {product.name || "名称未設定"}
                </h3>

                {/* 商品説明 */}
                <p
                  style={{
                    color: "var(--color-text-secondary)",
                    fontSize: "14px",
                    minHeight: "40px",
                  }}
                >
                  {product.description || "説明はありません"}
                </p>

                {/* 価格表示 */}
                {/* var(--color-primary)を使ってブランドカラーに合わせる */}
                <p
                  style={{
                    fontSize: "20px",
                    fontWeight: "bold",
                    color: "var(--color-primary)",
                  }}
                >
                  ¥{product.price !== undefined && product.price !== null
                    ? product.price.toLocaleString()
                    : "---"}
                </p>

                {/* カートに追加ボタン */}
                {/* btn-successクラスを使ってモダンなグラデーションボタンにする */}
                <button
                  onClick={() => handleAddToCart(product.id)}
                  className="btn-success"
                  style={{
                    width: "100%",
                  }}
                >
                  カートに追加
                </button>
              </div>
            );
          })
        ) : (
          // 商品がない場合（フォールバック）
          // 検索中かどうかでメッセージを変える
          searchKeyword && searchKeyword.trim() !== "" ? (
            <p style={{ gridColumn: "1 / -1", color: "var(--color-text-muted)", textAlign: "center" }}>
              該当する商品が見つかりませんでした。別のキーワードでお試しください。
            </p>
          ) : (
            <p>商品がありません。</p>
          )
        )}
      </div>

      {/* ====================================
          クーポン一覧ポップアップ
          利用可能なクーポンコードを一覧表示する
          ==================================== */}
      {showCouponPopup && (
        <>
          {/* オーバーレイ（背景の暗い部分） */}
          {/* クリックするとポップアップを閉じる */}
          {/* backdrop-filterでぼかし効果をかけてモダンにする */}
          <div
            onClick={handleCloseCouponPopup}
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

          {/* ポップアップ本体 */}
          {/* var(--shadow-xl)とvar(--radius-lg)でモダンなモーダルにする */}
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
            {/* ポップアップのヘッダー */}
            {/* var(--color-primary)のグラデーションを使ってモダンなヘッダーにする */}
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

              {/* 閉じるボタン */}
              <button
                onClick={handleCloseCouponPopup}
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

            {/* 説明テキスト */}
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

            {/* クーポン一覧（スクロール可能） */}
            <div
              style={{
                overflowY: "auto",
                padding: "15px 20px",
                flex: 1,
              }}
            >
              {/* クーポンデータをループして1つずつ表示する */}
              {availableCoupons && availableCoupons.length > 0 ? (
                availableCoupons.map((coupon, index) => {
                  // 念のためnullチェック（フォールバック）
                  if (!coupon || !coupon.code) {
                    return null;
                  }

                  return (
                    <div
                      key={coupon.code + "-" + index}
                      style={{
                        padding: "14px",
                        marginBottom: "10px",
                        border: "1px solid var(--color-border)",
                        borderRadius: "var(--radius-md)",
                        backgroundColor: "var(--color-bg-card)",
                        transition: "box-shadow var(--transition-fast)",
                      }}
                    >
                      {/* クーポンの上段（アイコン・名前・コード） */}
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "10px",
                          marginBottom: "6px",
                        }}
                      >
                        {/* アイコン */}
                        <span style={{ fontSize: "24px" }}>
                          {coupon.icon || "🎫"}
                        </span>

                        {/* クーポン名 */}
                        <div style={{ flex: 1 }}>
                          <div
                            style={{
                              fontWeight: "bold",
                              fontSize: "15px",
                              color: coupon.color || "#333",
                            }}
                          >
                            {coupon.name || "クーポン名なし"}
                          </div>
                        </div>

                        {/* クーポンコードのバッジ */}
                        <div
                          style={{
                            padding: "4px 12px",
                            backgroundColor: coupon.color || "#999",
                            color: "#fff",
                            borderRadius: "var(--radius-sm)",
                            fontSize: "16px",
                            fontWeight: "bold",
                            fontFamily: "monospace",
                            letterSpacing: "2px",
                          }}
                        >
                          {coupon.code || "----"}
                        </div>
                      </div>

                      {/* クーポンの説明文 */}
                      <div
                        style={{
                          fontSize: "13px",
                          color: "var(--color-text-secondary)",
                          marginBottom: "4px",
                          paddingLeft: "34px",
                        }}
                      >
                        {coupon.description || "説明はありません"}
                      </div>

                      {/* 利用条件 */}
                      <div
                        style={{
                          fontSize: "12px",
                          color: "var(--color-text-muted)",
                          paddingLeft: "34px",
                        }}
                      >
                        ⚠️ {coupon.condition || "条件なし"}
                      </div>
                    </div>
                  );
                })
              ) : (
                // クーポンがない場合（フォールバック）
                <p style={{ textAlign: "center", color: "var(--color-text-muted)" }}>
                  現在利用可能なクーポンはありません。
                </p>
              )}
            </div>

            {/* ポップアップのフッター */}
            <div
              style={{
                padding: "12px 20px",
                borderTop: "1px solid var(--color-border-light)",
                textAlign: "center",
              }}
            >
              {/* btn-secondaryクラスを使ってモダンな閉じるボタンにする */}
              <button
                onClick={handleCloseCouponPopup}
                className="btn-secondary"
                style={{
                  padding: "10px 40px",
                }}
              >
                閉じる
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

// コンポーネントをエクスポートする
export default ProductList;

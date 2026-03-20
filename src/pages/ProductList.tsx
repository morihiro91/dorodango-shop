// ====================================
// 商品一覧ページ
// すべての商品を表示して、カートに追加できるようにする
// ====================================

import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import products from "../data/products";
import { useCart } from "../context/CartContext";

// 商品一覧ページのコンポーネント
const ProductList: React.FC = () => {
  // カートの操作用フック
  const { addToCart, getTotalCount, cartItems } = useCart();

  // ページ遷移用のフック
  const navigate = useNavigate();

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

  // カートページに遷移するハンドラー
  const handleGoToCart = () => {
    navigate("/cart");
  };

  // 商品明細ページに遷移するハンドラー
  const handleGoToDetail = (productId: number) => {
    navigate("/product/" + productId);
  };

  return (
    <div style={{ padding: "20px", maxWidth: "1200px", margin: "0 auto" }}>
      {/* ページのヘッダー部分 */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "30px",
          borderBottom: "2px solid #333",
          paddingBottom: "15px",
        }}
      >
        <h1 style={{ margin: 0 }}>商品一覧</h1>

        {/* カートへのリンクボタン */}
        <button
          onClick={handleGoToCart}
          style={{
            padding: "10px 20px",
            backgroundColor: "#ff6600",
            color: "white",
            border: "none",
            borderRadius: "5px",
            cursor: "pointer",
            fontSize: "16px",
          }}
        >
          🛒 カートを見る（{getTotalCount()}点）
        </button>
      </div>

      {/* 検索バー */}
      <div
        style={{
          marginBottom: "20px",
          display: "flex",
          alignItems: "center",
          gap: "10px",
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
          <input
            type="text"
            value={searchKeyword || ""} // undefinedの場合は空文字にする（フォールバック）
            onChange={handleSearchChange}
            placeholder="商品名や説明文で検索..."
            style={{
              width: "100%",
              padding: "12px 15px",
              paddingRight: searchKeyword ? "40px" : "15px",
              border: "2px solid #ddd",
              borderRadius: "8px",
              fontSize: "16px",
              boxSizing: "border-box",
              outline: "none",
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
                color: "#999",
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
        <p style={{ marginBottom: "15px", color: "#666" }}>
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
                style={{
                  border: "1px solid #ddd",
                  borderRadius: "8px",
                  padding: "15px",
                  backgroundColor: "#fff",
                  boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
                }}
              >
                {/* 商品画像（クリックで明細ページに遷移する） */}
                <img
                  src={product.image || "https://placehold.co/300x300?text=No+Image"}
                  alt={product.name || "商品画像"}
                  onClick={() => handleGoToDetail(product.id)}
                  style={{
                    width: "100%",
                    height: "200px",
                    objectFit: "cover",
                    borderRadius: "4px",
                    cursor: "pointer",
                  }}
                />

                {/* 商品名（クリックで明細ページに遷移する） */}
                <h3
                  onClick={() => handleGoToDetail(product.id)}
                  style={{
                    marginTop: "10px",
                    marginBottom: "5px",
                    cursor: "pointer",
                    color: "#2980b9",
                  }}
                >
                  {product.name || "名称未設定"}
                </h3>

                {/* 商品説明 */}
                <p
                  style={{
                    color: "#666",
                    fontSize: "14px",
                    minHeight: "40px",
                  }}
                >
                  {product.description || "説明はありません"}
                </p>

                {/* 価格表示 */}
                <p
                  style={{
                    fontSize: "20px",
                    fontWeight: "bold",
                    color: "#e74c3c",
                  }}
                >
                  ¥{product.price !== undefined && product.price !== null
                    ? product.price.toLocaleString()
                    : "---"}
                </p>

                {/* カートに追加ボタン */}
                <button
                  onClick={() => handleAddToCart(product.id)}
                  style={{
                    width: "100%",
                    padding: "10px",
                    backgroundColor: "#2ecc71",
                    color: "white",
                    border: "none",
                    borderRadius: "5px",
                    cursor: "pointer",
                    fontSize: "16px",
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
            <p style={{ gridColumn: "1 / -1", color: "#999", textAlign: "center" }}>
              該当する商品が見つかりませんでした。別のキーワードでお試しください。
            </p>
          ) : (
            <p>商品がありません。</p>
          )
        )}
      </div>
    </div>
  );
};

// コンポーネントをエクスポートする
export default ProductList;

# CLAUDE.md

## プロジェクト概要

dorodango-shop は React + TypeScript の EC デモアプリ。商品一覧→カート→配送先→決済→注文完了の購入フローを持つ。

## コマンド

- `npm start` — dev server (http://localhost:3000)
- `npm test -- --watchAll=false` — テスト実行（CI モード）
- `npm test -- --testPathPattern=<pattern>` — 特定テスト実行
- `npm run build` — プロダクションビルド
- `node_modules/.bin/tsc --noEmit` — 型チェック

## 技術スタック

- React 19 / TypeScript（strict mode）
- テスト: Jest + React Testing Library
- ESLint: react-app preset（package.json で設定）

## ディレクトリ構成

```
src/
├── domain/              # ビジネスロジック（React非依存、純粋関数）
│   ├── cart.ts          # CartItem型 + カート操作（add/remove/subtotal等）
│   ├── discount/        # 割引ドメイン
│   │   ├── types.ts     # CouponDefinition, AppliedCoupon, ComboDeal等
│   │   ├── combo.ts     # コンボ割引の計算・おすすめ
│   │   ├── coupon.ts    # クーポンバリデーション
│   │   ├── pricing.ts   # 割引額計算・合計金額
│   │   └── index.ts     # re-export
│   ├── order.ts         # OrderData型 + 注文生成
│   └── types.ts         # 振る舞いのない単純型（Product, PaymentMethod）
│
├── application/hooks/   # カスタムフック（domain と data のバインド層）
│   ├── useCartSummary   # カート集計（小計・割引・合計・決済手数料）
│   ├── useComboDiscount # コンボ割引とおすすめ商品
│   ├── useProducts      # 商品データアクセス
│   ├── useProductSearch # 商品検索・フィルタリング
│   ├── useViewerCounts  # 閲覧人数シミュレーション
│   └── useAddToCartWithRecommendation
│
├── data/                # データ定義（モック、将来API化する想定）
│   ├── coupons.ts       # クーポン定義 + 表示情報（単一ソース）
│   ├── products.ts      # 商品データ
│   ├── comboDeals.ts    # コンボ割引データ
│   ├── paymentMethods.ts # 決済方法データ
│   └── shippingMethods.ts # 配送方法データ
│
├── context/             # React Context（状態管理の薄いラッパー）
│   └── CartContext.tsx   # Cart ドメイン関数に委譲
│
├── pages/               # ページコンポーネント（ルーティング単位）
│   ├── ProductList.tsx  # 商品一覧
│   ├── ProductDetail.tsx # 商品詳細
│   ├── Cart.tsx         # カート
│   ├── Shipping.tsx     # 配送先・配送方法
│   ├── Payment.tsx      # 決済方法・クーポン・注文確定
│   └── OrderDetail.tsx  # 注文完了
│
└── components/          # 再利用可能な UI コンポーネント
```

## アーキテクチャの原則

### 依存の方向

```
pages/components → application/hooks → domain（純粋関数）
                         ↓
                    data/（データ定義）
```

- **domain/ は外部に依存しない**。React・data/ を import しない
- **domain関数が外部データを必要とする場合は引数で注入**（例: `validateCoupon(..., findCoupon)`）
- **data/ のバインドは application/hooks/ で行う**。pages/components は data/ を直接 import しない（表示専用データを除く）

### 型と振る舞いを一緒に置く

- `cart.ts` に CartItem型とカート操作を凝集
- `discount/` にクーポン型とバリデーション・計算を凝集
- 振る舞いのない単純な型だけ `types.ts` に置く

### コンポーネントの責務

- **pages/**: レイアウト + hooks呼び出し + UI描画。ビジネスロジックを書かない
- **components/**: props で受け取って描画するだけ。data/ や domain/ を直接 import しない（表示専用データを除く）
- **Context**: 状態の保持と更新のみ。計算は domain/ の関数に委譲

## コーディング規約

- **コメント**: コードから読み取れることをコメントしない。「なぜ」だけ書く
- **過剰防御しない**: TypeScript の型システムを信頼する。`product.price !== undefined && product.price !== null` のようなチェックは不要
- **データ重複を避ける**: 同じ情報は1箇所で定義する（例: クーポンの定義と表示情報は `coupons.ts` に統合済み）
- **条件をデータに持たせる**: ロジック内の ID ハードコード（`id === "nekopos"`）ではなく、データにフラグを追加する（`freeShippingEligible`）
- **合計計算を自前でしない**: `grandTotal()` 等のドメイン関数を使う

## テスト

- テストは `domain/__tests__/` に配置
- `cart.test.ts`: カート操作（add/remove/subtotal等）14件
- `discount.test.ts`: クーポンバリデーション・割引計算 44件
- ドメインの純粋関数を中心にテスト。UI テストは最小限

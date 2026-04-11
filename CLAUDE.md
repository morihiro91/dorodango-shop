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

## ドメインモデル設計方針

増田亨さんの DDD アプローチに基づく。「業務の関心事をコードで表現する」ことを最優先にする。

### 値オブジェクト

業務上意味のある「値」を、プリミティブ型のまま扱わず、専用の型+振る舞いとして表現する。

| 値オブジェクト | 内容 | 現状の問題 |
|---|---|---|
| `Money` | 金額（price, discountAmount, fee, subtotal 等） | `number` のまま。加算・比較・表示が呼び出し側に散在 |
| `Quantity` | 数量（1以上99以下） | `number` のまま。上下限チェックが Cart.tsx に直書き |
| `CouponCode` | クーポンコード（4桁数字） | `string` のまま。trim・バリデーションが呼び出し側に散在 |

```typescript
// 目指す姿の例
type Money = { readonly amount: number };
const money = (amount: number): Money => ({ amount: Math.max(0, amount) });
const addMoney = (a: Money, b: Money): Money => money(a.amount + b.amount);
const subtractMoney = (a: Money, b: Money): Money => money(a.amount - b.amount);
const formatMoney = (m: Money): string => `¥${m.amount.toLocaleString()}`;
```

### ファーストクラスコレクション

コレクション（配列）をラップし、業務操作をメソッドとして持たせる。

| コレクション | 内容 | 現状の問題 |
|---|---|---|
| `Cart`（CartItems） | カート内商品の集合 | `CartItem[]` + バラバラの関数。subtotal計算がCartContext・useCartSummary・Cart.tsに分散 |
| `AppliedCoupons` | 適用済みクーポンの集合 | `AppliedCoupon[]` のまま。追加・削除・重複チェックが Payment.tsx に直書き |

```typescript
// 目指す姿の例
type Cart = { readonly items: readonly CartItem[] };
const emptyCart: Cart = { items: [] };
const addToCart = (cart: Cart, product: Product): Cart => ...;
const cartSubtotal = (cart: Cart): Money => ...;
const cartItemCount = (cart: Cart): number => ...;
```

### 区分オブジェクト

列挙型（enum / union type）を「振る舞いを持つオブジェクト」にする。

| 区分 | 内容 | 現状の問題 |
|---|---|---|
| `CouponType` | クーポン種別（fixed, percent, free 等） | `string` union + Strategy マップ。種別固有のロジック（どの項目を割引するか）が CouponDefinition の optional フィールドに散在 |

```typescript
// 現状: optional フィールドの組み合わせで種別を表現
type CouponDefinition = {
  type: CouponType;
  discountAmount?: number;  // fixed/item_fixed/target_fixed のみ使用
  discountRate?: number;    // percent のみ使用
  targetProductIds?: number[]; // target_fixed のみ使用
  // ...他にも種別依存のフィールドが多数
};

// 目指す姿: 種別ごとに必要なフィールドだけを持つ判別共用体
type CouponDefinition =
  | { type: "fixed"; code: string; label: string; amount: Money; exclusiveGroup?: string }
  | { type: "percent"; code: string; label: string; rate: number; exclusiveGroup?: string }
  | { type: "free"; code: string; label: string; exclusiveGroup?: string }
  | { type: "item_fixed"; code: string; label: string; amount: Money; targetProductId: number; ... }
  // ...
```

### ドメインモデルの配置

```
domain/
├── money.ts             # 値オブジェクト: 金額
├── quantity.ts          # 値オブジェクト: 数量
├── cart.ts              # ファーストクラスコレクション: カート
├── discount/            # 割引ドメイン
│   ├── CouponDefinition.ts  # 判別共用体 + 種別ごとの割引計算
│   ├── AppliedCoupons.ts    # ファーストクラスコレクション
│   ├── ComboDeal.ts         # コンボ割引
│   └── index.ts
├── order.ts             # 注文の生成
├── ports.ts             # Repository インターフェース
└── types.ts             # Product, PaymentMethod
```

## 現状のアーキテクチャ

リファクタリング途中。Ports & Adapters の構造は整ったが、ドメインモデルが貧血気味。

### ディレクトリ構成（現状）

```
src/
├── domain/              # ビジネスロジック（React非依存、純粋関数）
│   ├── cart.ts          # CartItem型 + カート操作関数
│   ├── discount/        # 割引ドメイン
│   │   ├── types.ts     # 型定義（optional フィールド多数の CouponDefinition）
│   │   ├── combo.ts     # コンボ割引
│   │   ├── coupon.ts    # クーポンバリデーション
│   │   ├── pricing.ts   # 割引額計算（Strategy Pattern）
│   │   └── index.ts
│   ├── order.ts         # 注文生成
│   ├── ports.ts         # Repository インターフェース
│   └── types.ts         # Product, PaymentMethod
│
├── adapters/            # Port の実装（インメモリ）
│   └── repositories.ts
│
├── application/hooks/   # カスタムフック（adapters と domain のバインド）
├── data/                # データ定義（モック）
├── context/             # React Context
├── pages/               # ページコンポーネント
└── components/          # UI コンポーネント
```

### 現状の問題（増田 DDD の観点から）

1. **値オブジェクトがない**: 金額が `number`、数量が `number`。業務上の制約（金額は0以上、数量は1-99）がドメインの外に漏れている
2. **ファーストクラスコレクションがない**: `CartItem[]` や `AppliedCoupon[]` が生の配列のまま。コレクションに対する操作が散在
3. **CouponDefinition が太い**: optional フィールドの組み合わせで種別を表現。どのフィールドがどの種別で使われるか型から読み取れない
4. **ドメインオブジェクトに振る舞いがない**: 型と関数が分離している（cart.ts の `CartItem` 型と `addItem` 関数）

## コーディング規約

- **コメント**: コードから読み取れることをコメントしない。「なぜ」だけ書く
- **過剰防御しない**: TypeScript の型システムを信頼する
- **データ重複を避ける**: 同じ情報は1箇所で定義する
- **条件をデータに持たせる**: ロジック内の ID ハードコードではなく、データにフラグを追加する
- **合計計算を自前でしない**: ドメイン関数を使う
- **値を裸で扱わない**: 業務上意味のある値は値オブジェクトにする（Money, Quantity 等）
- **コレクションを裸で扱わない**: 業務操作があるコレクションはファーストクラスコレクションにする

## テスト

- テストは `domain/__tests__/` に配置
- `cart.test.ts`: カート操作 14件
- `discount.test.ts`: クーポンバリデーション・割引計算 44件
- ドメインの純粋関数を中心にテスト
- 値オブジェクト・ファーストクラスコレクションのテストを厚くする

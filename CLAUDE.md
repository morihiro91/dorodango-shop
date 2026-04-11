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
│   │   ├── coupon.ts    # クーポンバリデーション（ルール配列パターン）
│   │   ├── pricing.ts   # 割引額計算（Strategy Pattern）・合計金額
│   │   └── index.ts     # re-export
│   ├── order.ts         # OrderData型 + 注文生成
│   ├── ports.ts         # Repository インターフェース（Ports & Adapters）
│   └── types.ts         # 振る舞いのない単純型（Product, PaymentMethod）
│
├── adapters/            # Port の実装（現在はインメモリ、将来 API に差し替え可能）
│   └── repositories.ts  # ProductRepository, CouponRepository, ComboDealRepository
│
├── application/hooks/   # カスタムフック（adapters と domain のバインド層）
│   ├── useCartSummary   # カート集計（小計・コンボ割引・クーポン割引・合計）
│   ├── useComboDiscount # コンボ割引のおすすめ商品
│   ├── useProducts      # 商品データアクセス
│   ├── useProductSearch # 商品検索・フィルタリング
│   ├── useViewerCounts  # 閲覧人数シミュレーション
│   └── useAddToCartWithRecommendation # カート追加 + おすすめ情報（UIは返さない）
│
├── data/                # データ定義（モック）
│   ├── coupons.ts       # クーポン定義 + 表示情報（単一ソース）
│   ├── products.ts      # 商品データ
│   ├── comboDeals.ts    # コンボ割引データ
│   ├── paymentMethods.ts # 決済方法データ
│   └── shippingMethods.ts # 配送方法データ（freeShippingEligible フラグ含む）
│
├── context/             # React Context（状態管理の薄いラッパー）
│   └── CartContext.tsx   # Cart ドメイン関数に委譲
│
├── pages/               # ページコンポーネント（ルーティング単位）
└── components/          # 再利用可能な UI コンポーネント
```

## アーキテクチャ（Ports & Adapters）

### 依存の方向

```
pages/components → application/hooks → adapters → data/
                         ↓
                   domain（純粋関数、外部依存なし）
```

- **domain/ は外部に一切依存しない**（React, data/, adapters/ を import しない）
- **domain が外部データを必要とする場合**は Port（interface）を `ports.ts` に定義し、引数で注入する
- **adapters/ が Port を実装**する。現在はインメモリデータだが、API に差し替える場合はここだけ変更
- **application/hooks が adapters と domain を結合**する。pages は adapters を直接使わない（表示専用データを除く）

### 適用しているデザインパターン

| パターン | 適用箇所 | 目的 |
|---------|---------|------|
| **Strategy** | `discount/pricing.ts` の `discountStrategies` | クーポン種別追加時に既存コードを修正せず拡張（OCP） |
| **Chain of Responsibility** | `discount/coupon.ts` の `validationRules` | バリデーションルールの追加・並べ替えが容易 |
| **Repository** | `domain/ports.ts` + `adapters/repositories.ts` | データアクセスの抽象化（DIP） |
| **Ports & Adapters** | domain ↔ adapters の分離 | ドメインの純粋性を保証 |

### 型と振る舞いを一緒に置く

- `cart.ts` に CartItem型とカート操作を凝集
- `discount/` にクーポン型とバリデーション・計算を凝集
- 振る舞いのない単純な型だけ `types.ts` に置く

### コンポーネントの責務

- **pages/**: レイアウト + hooks 呼び出し + UI 描画 + UI フィードバック（alert 等）
- **components/**: props で受け取って描画するだけ
- **hooks/**: ドメインロジックの結果を返す。UI 操作（alert, navigate 等）は行わない
- **Context**: 状態の保持と更新のみ。計算は domain/ に委譲

## コーディング規約

- **コメント**: コードから読み取れることをコメントしない。「なぜ」だけ書く
- **過剰防御しない**: TypeScript の型システムを信頼する
- **データ重複を避ける**: 同じ情報は1箇所で定義する
- **条件をデータに持たせる**: ロジック内の ID ハードコードではなく、データにフラグを追加する
- **合計計算を自前でしない**: `grandTotal()` 等のドメイン関数を使う
- **新しいクーポン種別の追加**: `discount/types.ts` に型を追加 → `pricing.ts` の `discountStrategies` にエントリ追加

## テスト

- テストは `domain/__tests__/` に配置
- `cart.test.ts`: カート操作 14件
- `discount.test.ts`: クーポンバリデーション・割引計算 44件
- ドメインの純粋関数を中心にテスト。UI テストは最小限

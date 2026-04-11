# アーキテクチャ規約

## 現状の課題

このコードベースは「泥団子（Big Ball of Mud）」状態にある。

- ページコンポーネントにビジネスロジック・データ定義・UIが混在（ProductList.tsx: 755行）
- ドメインモデルが存在せず、型定義がデータファイルに散在
- 割引計算が3ファイルに分散し、統一的なインターフェースがない
- 配送方法などの設定データがコンポーネント内にハードコード

## ディレクトリ構成

```
src/
├── domain/           # ドメイン層：ビジネスルールの中心
│   ├── models/       # エンティティ・値オブジェクト
│   ├── services/     # ドメインサービス（複数エンティティにまたがるロジック）
│   └── rules/        # ビジネスルール（バリデーション、割引ルール等）
│
├── application/      # アプリケーション層：ユースケースの実行
│   ├── usecases/     # ユースケース（1操作 = 1ファイル）
│   └── hooks/        # カスタムフック（UIとドメインの橋渡し）
│
├── infrastructure/   # インフラ層：外部との接続
│   ├── data/         # データ定義・モックデータ（将来的にAPI化）
│   └── repositories/ # データアクセスの抽象化
│
├── presentation/     # プレゼンテーション層：UI
│   ├── pages/        # ページコンポーネント（ルーティング単位）
│   ├── components/   # 再利用可能なUIコンポーネント
│   └── layouts/      # レイアウトコンポーネント
│
└── shared/           # 共有ユーティリティ
    ├── types/        # 共有型定義
    └── utils/        # 純粋なヘルパー関数（ドメイン知識を持たない）
```

## レイヤーの責務と依存ルール

```
presentation → application → domain ← infrastructure
```

- **依存は内側に向かう**。domain層は他のどの層にも依存しない。
- **presentation → domain を直接参照しない**。必ずapplication層（hooks/usecases）を経由する。
- **infrastructure → domain に依存する**（リポジトリがドメインモデルを返す）。

### domain層

ビジネスルールの唯一の置き場所。React・ブラウザAPI・外部ライブラリに依存しない。

```typescript
// domain/models/Order.ts
export type OrderId = string;

export interface Order {
  id: OrderId;
  items: OrderItem[];
  shipping: ShippingInfo;
  payment: PaymentMethod;
  discount: DiscountResult;
  totalAmount: number;
  orderedAt: Date;
}

// ファクトリ関数でオブジェクト生成を集約
export function createOrder(params: CreateOrderParams): Order {
  const discount = calculateTotalDiscount(params.items, params.coupons);
  const totalAmount = calculateGrandTotal(params.subtotal, params.shippingFee, discount);
  return {
    id: generateOrderId(),
    items: params.items,
    shipping: params.shipping,
    payment: params.payment,
    discount,
    totalAmount,
    orderedAt: new Date(),
  };
}
```

```typescript
// domain/rules/discountRules.ts
// ビジネスルールは述語関数として表現する
export function isCouponApplicable(coupon: Coupon, cart: CartItem[]): boolean {
  return [
    checkExpiry(coupon),
    checkMinimumAmount(coupon, cart),
    checkTargetProducts(coupon, cart),
    checkExclusivity(coupon),
  ].every(result => result.valid);
}
```

### application層

ユースケースの実行とUIへのデータ提供。ドメインロジックを呼び出して結果を返す。

```typescript
// application/hooks/useCheckout.ts
export function useCheckout() {
  const { cartItems, clearCart } = useCart();

  const checkout = (shipping: ShippingInfo, paymentMethod: PaymentMethod) => {
    // ドメインサービスを呼ぶだけ。ビジネスロジックは書かない。
    const order = createOrder({
      items: cartItems,
      shipping,
      payment: paymentMethod,
      coupons: appliedCoupons,
      subtotal: calculateSubtotal(cartItems),
      shippingFee: shipping.method.fee,
    });
    clearCart();
    return order;
  };

  return { checkout };
}
```

### presentation層

UIの描画のみ。ビジネスロジック・計算・バリデーションは書かない。

```typescript
// presentation/pages/Payment.tsx
function PaymentPage() {
  const { checkout } = useCheckout();
  const { shippingInfo } = useShipping();

  const handleConfirm = () => {
    const order = checkout(shippingInfo, selectedPayment);
    navigate(`/order/${order.id}`, { state: order });
  };

  return <PaymentForm onConfirm={handleConfirm} />;
}
```

### infrastructure層

データアクセスを抽象化する。現在はモックデータだが、将来API化しても呼び出し側は変更不要。

```typescript
// infrastructure/repositories/productRepository.ts
import { products } from "../data/products";
import type { Product } from "../../domain/models/Product";

export function findAllProducts(): Product[] {
  return products; // 将来: return fetch("/api/products").then(r => r.json());
}

export function findProductById(id: number): Product | undefined {
  return products.find(p => p.id === id);
}
```

## コーディング規約

### 1. コンポーネントの分割基準

**1ファイル150行以下を目安にする。** 超えたら分割を検討する。

分割の方針：
- **UIの繰り返し** → 子コンポーネントに抽出
- **状態管理が複雑** → カスタムフックに抽出
- **ビジネスロジックがある** → domain層に移動
- **データ取得・変換がある** → application層のhooksに移動

```
❌ Bad: ProductList.tsx (755行、検索・フィルタ・ポップアップ・アニメーション全部入り)

✅ Good:
  presentation/pages/ProductList.tsx      — ページレイアウトのみ（~80行）
  presentation/components/ProductCard.tsx — 商品カード（~60行）
  presentation/components/CouponPopup.tsx — クーポンポップアップ（~80行）
  application/hooks/useProductSearch.ts   — 検索・フィルタロジック（~40行）
```

### 2. ビジネスロジックの配置

**UIコンポーネントにビジネスロジックを書かない。**

```typescript
// ❌ Bad: コンポーネント内で割引計算
function Cart() {
  const discount = cartItems.reduce((sum, item) => {
    if (item.product.id === 1 && hasJeans) return sum + 500;
    return sum;
  }, 0);
}

// ✅ Good: ドメインサービスで計算し、hooksで呼び出す
// domain/services/discountService.ts
export function calculateComboDiscount(items: CartItem[]): number { ... }

// application/hooks/useCartSummary.ts
export function useCartSummary() {
  const { cartItems } = useCart();
  const comboDiscount = calculateComboDiscount(cartItems);
  return { comboDiscount };
}
```

### 3. 設定データの管理

**コンポーネント内にデータ定義をハードコードしない。** `infrastructure/data/` に配置する。

```typescript
// ❌ Bad: Shipping.tsx内に配送方法をハードコード
const shippingMethods = [
  { id: "nekopos", name: "ネコポス", fee: 200 },
  // ...7件
];

// ✅ Good: データ層に分離
// infrastructure/data/shippingMethods.ts
export const shippingMethods: ShippingMethod[] = [ ... ];
```

### 4. 型定義の管理

**ドメインモデルの型は `domain/models/` に置く。** データファイルに型を定義しない。

```typescript
// ❌ Bad: data/products.ts に Product型を定義
export interface Product { ... }
export const products: Product[] = [ ... ];

// ✅ Good: 型はdomain、データはinfrastructure
// domain/models/Product.ts
export interface Product { id: number; name: string; price: number; ... }

// infrastructure/data/products.ts
import type { Product } from "../../domain/models/Product";
export const products: Product[] = [ ... ];
```

### 5. バリデーションルール

**バリデーションはルール関数の配列として表現する。** 条件分岐のネストを避ける。

```typescript
// ❌ Bad: ネストした条件分岐
if (coupon.type === "percent") {
  if (coupon.minAmount && subtotal < coupon.minAmount) {
    return { valid: false, message: "最低金額未満" };
  }
  if (coupon.exclusive && otherCoupons.length > 0) {
    return { valid: false, message: "併用不可" };
  }
}

// ✅ Good: ルール関数の配列（Strategy Pattern）
type ValidationRule = (coupon: Coupon, context: ValidationContext) => ValidationResult;

const rules: ValidationRule[] = [
  checkMinimumAmount,
  checkExclusivity,
  checkExpiry,
  checkTargetProducts,
];

export function validateCoupon(coupon: Coupon, context: ValidationContext): ValidationResult {
  for (const rule of rules) {
    const result = rule(coupon, context);
    if (!result.valid) return result;
  }
  return { valid: true };
}
```

### 6. カスタムフックの設計

**1つのフックは1つの関心事を扱う。**

```
useCart()          — カートの状態管理
useCartSummary()   — 小計・割引・合計の計算
useProductSearch() — 商品検索・フィルタ
useCheckout()      — 注文確定のユースケース
useCoupon()        — クーポンの適用・検証
```

### 7. 状態管理

- **グローバル状態**（Context）: カート、認証など、複数ページで共有する状態のみ
- **ページ状態**（useState）: フォーム入力、UI表示切替など、そのページ限定の状態
- **Context内にビジネスロジックを書かない。** Contextは状態の保持と更新のみ。計算はhooksで行う。

```typescript
// ❌ Bad: Context内で割引計算
const CartContext = {
  getTotalWithDiscount: () => {
    // 50行の計算ロジック...
  }
};

// ✅ Good: Contextは状態管理のみ、計算はhooksで
// context/CartContext.tsx
const CartContext = {
  cartItems,
  addToCart,
  removeFromCart,
  updateQuantity,
};

// application/hooks/useCartSummary.ts
export function useCartSummary() {
  const { cartItems } = useCart();
  return {
    subtotal: calculateSubtotal(cartItems),
    comboDiscount: calculateComboDiscount(cartItems),
  };
}
```

### 8. テスト方針

- **domain層**: 単体テスト必須。すべてのビジネスルールをテストする
- **application層**: カスタムフックのテスト。ドメインロジックとの統合確認
- **presentation層**: 重要なインタラクションのみテスト。見た目のテストは最小限
- **infrastructure層**: データ変換のテスト

```
テストの比率目安:
  domain/     — 厚くテスト（ビジネスの正しさを保証）
  application/ — 中程度（ユースケースの流れを確認）
  presentation/ — 薄くテスト（クリティカルなUIのみ）
```

## リファクタリングの進め方

一度に全部やらない。以下の順序で段階的に進める。

### Phase 1: ドメインモデルの抽出

1. `domain/models/` に型定義を集約（Product, CartItem, Order, Coupon, ShippingMethod）
2. 既存のdata/ファイルからimportするように変更
3. **この段階では動作は変えない**

### Phase 2: ビジネスロジックの移動

1. `domain/services/` に割引計算を統合（discount, combo, coupon validation）
2. `domain/rules/` にバリデーションルールを移動
3. 既存のutils/から段階的に移行
4. **テストを先に移動・整備してからロジックを移す**

### Phase 3: カスタムフックの整備

1. `application/hooks/` にページ固有のロジックを抽出
2. useProductSearch, useCartSummary, useCheckout, useCoupon 等
3. ページコンポーネントからロジックを剥がす

### Phase 4: コンポーネントの分割

1. ProductList.tsx を分割（ProductCard, CouponPopup, SearchBar）
2. Shipping.tsx からフォームバリデーションを抽出
3. 各ページを150行以下に

### Phase 5: インフラ層の整備

1. `infrastructure/repositories/` でデータアクセスを抽象化
2. 配送方法などのハードコードデータを `infrastructure/data/` に移動
3. 将来のAPI化に備える

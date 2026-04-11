import * as Cart from "../cart";
import type { Product } from "../types";

const product = (id: number, price: number): Product => ({
  id,
  name: `商品${id}`,
  price,
  image: "",
  description: "",
});

const tshirt = product(1, 3980);
const jeans = product(2, 7980);

describe("Cart", () => {
  describe("addItem", () => {
    it("空のカートに追加できる", () => {
      const items = Cart.addItem([], tshirt);
      expect(items).toHaveLength(1);
      expect(items[0].product.id).toBe(1);
      expect(items[0].quantity).toBe(1);
    });

    it("同じ商品を追加すると数量が増える", () => {
      const items = Cart.addItem([{ product: tshirt, quantity: 1 }], tshirt);
      expect(items).toHaveLength(1);
      expect(items[0].quantity).toBe(2);
    });

    it("別の商品を追加するとアイテムが増える", () => {
      const items = Cart.addItem([{ product: tshirt, quantity: 1 }], jeans);
      expect(items).toHaveLength(2);
    });

    it("元の配列を変更しない", () => {
      const original = [{ product: tshirt, quantity: 1 }];
      Cart.addItem(original, tshirt);
      expect(original[0].quantity).toBe(1);
    });
  });

  describe("removeItem", () => {
    it("指定した商品を削除できる", () => {
      const items = Cart.removeItem(
        [{ product: tshirt, quantity: 2 }, { product: jeans, quantity: 1 }],
        1
      );
      expect(items).toHaveLength(1);
      expect(items[0].product.id).toBe(2);
    });

    it("存在しないIDを指定しても壊れない", () => {
      const items = [{ product: tshirt, quantity: 1 }];
      expect(Cart.removeItem(items, 999)).toHaveLength(1);
    });
  });

  describe("updateItemQuantity", () => {
    it("数量を更新できる", () => {
      const items = Cart.updateItemQuantity(
        [{ product: tshirt, quantity: 1 }],
        1,
        5
      );
      expect(items[0].quantity).toBe(5);
    });

    it("0以下を指定すると削除される", () => {
      const items = Cart.updateItemQuantity(
        [{ product: tshirt, quantity: 1 }],
        1,
        0
      );
      expect(items).toHaveLength(0);
    });
  });

  describe("subtotal", () => {
    it("空カートは0", () => {
      expect(Cart.subtotal([])).toBe(0);
    });

    it("価格×数量の合計を計算する", () => {
      expect(
        Cart.subtotal([
          { product: tshirt, quantity: 2 },
          { product: jeans, quantity: 1 },
        ])
      ).toBe(3980 * 2 + 7980);
    });
  });

  describe("totalCount", () => {
    it("空カートは0", () => {
      expect(Cart.totalCount([])).toBe(0);
    });

    it("全アイテムの数量を合計する", () => {
      expect(
        Cart.totalCount([
          { product: tshirt, quantity: 2 },
          { product: jeans, quantity: 3 },
        ])
      ).toBe(5);
    });
  });

  describe("hasProduct", () => {
    it("含まれていればtrue", () => {
      expect(Cart.hasProduct([{ product: tshirt, quantity: 1 }], 1)).toBe(true);
    });

    it("含まれていなければfalse", () => {
      expect(Cart.hasProduct([{ product: tshirt, quantity: 1 }], 2)).toBe(false);
    });
  });
});

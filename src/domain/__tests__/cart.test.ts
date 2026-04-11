import * as Cart from "../cart";
import type { Product } from "../types";
import { money } from "../money";
import { quantity } from "../quantity";

const product = (id: number, price: number): Product => ({
  id,
  name: `商品${id}`,
  price: money(price),
  image: "",
  description: "",
});

const tshirt = product(1, 3980);
const jeans = product(2, 7980);

const cartWith = (...entries: [Product, number][]): Cart.Cart => ({
  items: entries.map(([p, q]) => ({ product: p, quantity: quantity(q) })),
});

describe("Cart", () => {
  describe("addItem", () => {
    it("空のカートに追加できる", () => {
      const cart = Cart.addItem(Cart.empty, tshirt);
      expect(cart.items).toHaveLength(1);
      expect(cart.items[0].product.id).toBe(1);
      expect(cart.items[0].quantity.value).toBe(1);
    });

    it("同じ商品を追加すると数量が増える", () => {
      const cart = Cart.addItem(cartWith([tshirt, 1]), tshirt);
      expect(cart.items).toHaveLength(1);
      expect(cart.items[0].quantity.value).toBe(2);
    });

    it("別の商品を追加するとアイテムが増える", () => {
      const cart = Cart.addItem(cartWith([tshirt, 1]), jeans);
      expect(cart.items).toHaveLength(2);
    });

    it("元のカートを変更しない", () => {
      const original = cartWith([tshirt, 1]);
      Cart.addItem(original, tshirt);
      expect(original.items[0].quantity.value).toBe(1);
    });
  });

  describe("removeItem", () => {
    it("指定した商品を削除できる", () => {
      const cart = Cart.removeItem(cartWith([tshirt, 2], [jeans, 1]), 1);
      expect(cart.items).toHaveLength(1);
      expect(cart.items[0].product.id).toBe(2);
    });

    it("存在しないIDを指定しても壊れない", () => {
      const cart = cartWith([tshirt, 1]);
      expect(Cart.removeItem(cart, 999).items).toHaveLength(1);
    });
  });

  describe("updateQuantity", () => {
    it("数量を更新できる", () => {
      const cart = Cart.updateQuantity(cartWith([tshirt, 1]), 1, 5);
      expect(cart.items[0].quantity.value).toBe(5);
    });

    it("0以下を指定すると削除される", () => {
      const cart = Cart.updateQuantity(cartWith([tshirt, 1]), 1, 0);
      expect(cart.items).toHaveLength(0);
    });
  });

  describe("subtotal", () => {
    it("空カートは0", () => {
      expect(Cart.subtotal(Cart.empty).amount).toBe(0);
    });

    it("価格×数量の合計を計算する", () => {
      expect(Cart.subtotal(cartWith([tshirt, 2], [jeans, 1])).amount).toBe(3980 * 2 + 7980);
    });
  });

  describe("totalCount", () => {
    it("空カートは0", () => {
      expect(Cart.totalCount(Cart.empty)).toBe(0);
    });

    it("全アイテムの数量を合計する", () => {
      expect(Cart.totalCount(cartWith([tshirt, 2], [jeans, 3]))).toBe(5);
    });
  });

  describe("hasProduct", () => {
    it("含まれていればtrue", () => {
      expect(Cart.hasProduct(cartWith([tshirt, 1]), 1)).toBe(true);
    });

    it("含まれていなければfalse", () => {
      expect(Cart.hasProduct(cartWith([tshirt, 1]), 2)).toBe(false);
    });
  });

  describe("isEmpty", () => {
    it("空ならtrue", () => {
      expect(Cart.isEmpty(Cart.empty)).toBe(true);
    });

    it("商品があればfalse", () => {
      expect(Cart.isEmpty(cartWith([tshirt, 1]))).toBe(false);
    });
  });
});

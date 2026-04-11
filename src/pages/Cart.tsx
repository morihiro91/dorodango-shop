import React from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useCartSummary } from "../application/hooks/useCartSummary";
import { useComboDiscount } from "../application/hooks/useComboDiscount";
import { emptyCoupons } from "../domain/discount";
import * as M from "../domain/money";
import * as Q from "../domain/quantity";

const Cart: React.FC = () => {
  const { removeFromCart, updateQuantity, addToCart } = useCart();
  const navigate = useNavigate();
  const { cart, subtotal, comboDiscount, comboLabel, grandTotal } = useCartSummary("", emptyCoupons);
  const { recommendation, recommendProduct } = useComboDiscount();

  return (
    <div style={{ padding: "20px", maxWidth: "900px", margin: "0 auto" }}>
      <div className="page-header"><h1>カート</h1></div>

      {cart.items.length > 0 ? (
        <div>
          {cart.items.map((item) => (
            <div
              key={item.product.id} className="card"
              style={{ display: "flex", alignItems: "center", padding: "15px", marginBottom: "10px", borderRadius: "var(--radius-lg)", gap: "15px" }}
            >
              <img src={item.product.image} alt={item.product.name}
                style={{ width: "100px", height: "100px", objectFit: "cover", borderRadius: "var(--radius-md)" }} />
              <div style={{ flex: 1 }}>
                <h3 style={{ margin: "0 0 5px 0" }}>{item.product.name}</h3>
                <p style={{ margin: "0", color: "var(--color-primary)", fontWeight: "bold" }}>{M.format(item.product.price)}</p>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <button
                  onClick={() => {
                    const next = Q.decrement(item.quantity);
                    if (next) { updateQuantity(item.product.id, next.value); }
                    else if (window.confirm("この商品をカートから削除しますか？")) { removeFromCart(item.product.id); }
                  }}
                  style={{ width: "35px", height: "35px", fontSize: "18px", cursor: "pointer", border: "none", borderRadius: "var(--radius-md)", backgroundColor: "var(--color-primary-bg)", color: "var(--color-primary)", fontWeight: "bold" }}
                >-</button>
                <span style={{ fontSize: "18px", minWidth: "30px", textAlign: "center", fontWeight: "600" }}>{item.quantity.value}</span>
                <button
                  onClick={() => {
                    const next = Q.increment(item.quantity);
                    if (next) updateQuantity(item.product.id, next.value);
                    else alert("数量は99個までです。");
                  }}
                  style={{ width: "35px", height: "35px", fontSize: "18px", cursor: "pointer", border: "none", borderRadius: "var(--radius-md)", backgroundColor: "var(--color-primary-bg)", color: "var(--color-primary)", fontWeight: "bold" }}
                >+</button>
              </div>
              <div style={{ minWidth: "100px", textAlign: "right" }}>
                <p style={{ margin: "0", fontWeight: "bold", fontSize: "16px" }}>
                  {M.format(M.multiply(item.product.price, item.quantity.value))}
                </p>
              </div>
              <button className="btn-danger" onClick={() => {
                if (window.confirm("この商品をカートから削除しますか？")) removeFromCart(item.product.id);
              }}>削除</button>
            </div>
          ))}

          {recommendation && recommendProduct && (
            <div style={{ marginTop: "15px", padding: "15px", backgroundColor: "var(--color-warning-bg)", borderRadius: "var(--radius-lg)", border: "2px solid var(--color-warning)", display: "flex", alignItems: "center", gap: "15px" }}>
              <img src={recommendProduct.image} alt={recommendProduct.name} style={{ width: "80px", height: "80px", objectFit: "cover", borderRadius: "var(--radius-md)", border: "1px solid var(--color-border)", flexShrink: 0 }} />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: "bold", color: "var(--color-warning)", fontSize: "14px", marginBottom: "4px" }}>セット割引でおトク！</div>
                <div style={{ fontSize: "13px", color: "var(--color-text-secondary)", marginBottom: "6px" }}>
                  カートの「{recommendation.currentProductName}」に「{recommendProduct.name}」を追加すると
                  <span style={{ fontWeight: "bold", color: "var(--color-primary)" }}> 500円引き </span>になります！
                </div>
                <div style={{ fontSize: "13px", color: "var(--color-text-muted)" }}>
                  {recommendProduct.name}: {M.format(recommendProduct.price)} → セット割引後
                  <span style={{ fontWeight: "bold", color: "var(--color-success)" }}> 実質{M.format(M.subtract(recommendProduct.price, M.money(500)))}</span>
                </div>
              </div>
              <button className="btn-accent" onClick={() => {
                addToCart(recommendProduct);
                alert(recommendProduct.name + " をカートに追加しました！\nセット割引で500円引きになります！");
              }} style={{ whiteSpace: "nowrap", flexShrink: 0 }}>追加する</button>
            </div>
          )}

          <div style={{ marginTop: "20px", padding: "20px", backgroundColor: "var(--color-bg-elevated)", borderRadius: "var(--radius-lg)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", padding: "5px 0", fontSize: "16px" }}>
              <span>商品小計</span><span>{M.format(subtotal)}</span>
            </div>
            {M.isPositive(comboDiscount) && (
              <div style={{ display: "flex", justifyContent: "space-between", padding: "5px 0", color: "var(--color-warning)", fontWeight: "bold", fontSize: "15px" }}>
                <span>{comboLabel}</span><span>-{M.format(comboDiscount)}</span>
              </div>
            )}
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: "10px", paddingTop: "10px", borderTop: "2px solid var(--color-border)", fontWeight: "bold", fontSize: "20px" }}>
              <span>合計金額</span><span>{M.format(grandTotal)}</span>
            </div>
          </div>

          <div style={{ marginTop: "20px", display: "flex", justifyContent: "space-between" }}>
            <button className="btn-secondary" onClick={() => navigate("/")}>← 買い物を続ける</button>
            <button className="btn-accent" onClick={() => {
              if (cart.items.length === 0) { alert("カートに商品が入っていません。"); return; }
              navigate("/shipping");
            }}>レジに進む →</button>
          </div>
        </div>
      ) : (
        <div style={{ textAlign: "center", padding: "60px 20px" }}>
          <p style={{ fontSize: "20px", color: "var(--color-text-muted)", marginBottom: "8px", fontWeight: "500" }}>カートに商品が入っていません</p>
          <p style={{ fontSize: "14px", color: "var(--color-text-muted)", marginBottom: "24px" }}>商品一覧から気になるアイテムを追加してみましょう</p>
          <button className="btn-primary" onClick={() => navigate("/")}>商品一覧へ戻る</button>
        </div>
      )}
    </div>
  );
};

export default Cart;

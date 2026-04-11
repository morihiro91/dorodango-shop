import React from "react";
import { Routes, Route, useNavigate } from "react-router-dom";
import ProductList from "./pages/ProductList";
import Cart from "./pages/Cart";
import Shipping from "./pages/Shipping";
import Payment from "./pages/Payment";
import ProductDetail from "./pages/ProductDetail";
import OrderDetail from "./pages/OrderDetail";
import { useCart } from "./context/CartContext";
import "./App.css";

const Navbar: React.FC = () => {
  const navigate = useNavigate();
  const { totalCount } = useCart();

  return (
    <nav className="navbar">
      <div className="navbar-logo" onClick={() => navigate("/")}>
        <span>dorodango</span>
      </div>
      <div className="navbar-actions">
        <button className="navbar-btn navbar-btn-cart" onClick={() => navigate("/cart")}>
          カート
          {totalCount > 0 && <span className="cart-badge">{totalCount}</span>}
        </button>
      </div>
    </nav>
  );
};

function App() {
  return (
    <div style={{ minHeight: "100vh", backgroundColor: "var(--color-bg)" }}>
      <Navbar />
      <Routes>
        <Route path="/" element={<ProductList />} />
        <Route path="/product/:id" element={<ProductDetail />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/shipping" element={<Shipping />} />
        <Route path="/payment" element={<Payment />} />
        <Route path="/order-detail" element={<OrderDetail />} />
        <Route path="*" element={<ProductList />} />
      </Routes>
    </div>
  );
}

export default App;

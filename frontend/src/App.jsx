import { useState } from "react";
import { Routes, Route } from "react-router-dom";
import Layout from "./components/layout/Layout";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import Terms from "./pages/Terms";

export default function App() {
  const [cartCount, setCartCount] = useState(2);

  function handleAddToCart() {
    setCartCount((prev) => prev + 1);
  }

  return (
    <Routes>
      <Route
        element={
          <Layout
            cartCount={cartCount}
            outletContext={{ onAddToCart: handleAddToCart }}
          />
        }
      >
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="*" element={<Home />} />
      </Route>
    </Routes>
  );
}

import { useCallback, useEffect, useState } from "react";
import { AuthContext } from "./AuthContext";
import {
  getCurrentUser,
  loginUser,
  logoutUser,
  registerUser,
} from "../api/auth";
import {
  addCartItem,
  clearCartApi,
  fetchCart,
  removeCartItem,
  updateCartItemQty,
} from "../api/store";

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cartItems, setCartItems] = useState([]);
  const [cartCount, setCartCount] = useState(0);
  const [cartSubtotal, setCartSubtotal] = useState(0);

  const applyCartState = useCallback((data) => {
    const items = Array.isArray(data?.items) ? data.items : [];
    setCartItems(items);
    setCartCount(
      typeof data?.totalItems === "number"
        ? data.totalItems
        : items.reduce((sum, item) => sum + item.qty, 0)
    );
    setCartSubtotal(
      typeof data?.subtotal === "number"
        ? data.subtotal
        : items.reduce((sum, item) => sum + item.qty * (item.unit_price || 0), 0)
    );
  }, []);

  const refreshCart = useCallback(async () => {
    try {
      const data = await fetchCart();
      applyCartState(data);
    } catch {
      applyCartState({ items: [], totalItems: 0, subtotal: 0 });
    }
  }, [applyCartState]);

  useEffect(() => {
    let active = true;
    getCurrentUser()
      .then(async (data) => {
        if (!active) return;
        setUser(data.user);
        try {
          const cartData = await fetchCart();
          if (active) applyCartState(cartData);
        } catch {
          // Ignore cart error on initial boot
        }
      })
      .catch(() => {
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [applyCartState]);

  async function login(credentials) {
    const data = await loginUser(credentials);
    setUser(data.user);

    // Sync any local guest cart items into the user's persistent DB cart
    if (cartItems.length > 0) {
      for (const item of cartItems) {
        if (item.isGuest) {
          try {
            await addCartItem({
              product_id: item.product_id,
              qty: item.qty,
              size: item.size || "",
            });
          } catch {
            // Skip items that may be out of stock or non-DB sample items
          }
        }
      }
    }

    await refreshCart();
    return data.user;
  }

  async function register(details) {
    return registerUser(details);
  }

  async function logout() {
    await logoutUser();
    setUser(null);
    applyCartState({ items: [], totalItems: 0, subtotal: 0 });
  }

  async function addToCart(product, qty = 1, size = "") {
    if (user) {
      const data = await addCartItem({
        product_id: product.id,
        qty,
        size,
      });
      applyCartState(data);
      return data;
    }

    // Guest local cart state before user signs in
    setCartItems((prev) => {
      const idx = prev.findIndex(
        (i) => i.product_id === product.id && (i.size || "") === size
      );
      let next;
      if (idx >= 0) {
        next = prev.map((item, i) =>
          i === idx
            ? {
                ...item,
                qty: item.qty + qty,
                line_total: (item.qty + qty) * item.unit_price,
              }
            : item
        );
      } else {
        next = [
          ...prev,
          {
            id: `guest-${product.id}-${size}`,
            isGuest: true,
            product_id: product.id,
            product_name: product.name,
            unit_price: product.price,
            material: product.material,
            category_name: product.category_name || product.type,
            size,
            qty,
            line_total: qty * product.price,
          },
        ];
      }
      setCartCount(next.reduce((sum, item) => sum + item.qty, 0));
      setCartSubtotal(next.reduce((sum, item) => sum + item.line_total, 0));
      return next;
    });
    return null;
  }

  async function updateCartQty(itemId, qty) {
    if (user) {
      const data = await updateCartItemQty(itemId, qty);
      applyCartState(data);
      return;
    }

    setCartItems((prev) => {
      const next = prev.map((item) =>
        item.id === itemId
          ? { ...item, qty, line_total: qty * item.unit_price }
          : item
      );
      setCartCount(next.reduce((sum, item) => sum + item.qty, 0));
      setCartSubtotal(next.reduce((sum, item) => sum + item.line_total, 0));
      return next;
    });
  }

  async function removeFromCart(itemId) {
    if (user) {
      const data = await removeCartItem(itemId);
      applyCartState(data);
      return;
    }

    setCartItems((prev) => {
      const next = prev.filter((item) => item.id !== itemId);
      setCartCount(next.reduce((sum, item) => sum + item.qty, 0));
      setCartSubtotal(next.reduce((sum, item) => sum + item.line_total, 0));
      return next;
    });
  }

  async function clearCart() {
    if (user) {
      const data = await clearCartApi();
      applyCartState(data);
      return;
    }
    applyCartState({ items: [], totalItems: 0, subtotal: 0 });
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        cartItems,
        cartCount,
        cartSubtotal,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        refreshCart,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

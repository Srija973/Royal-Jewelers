import { api } from "./client";

export function fetchCategories() {
  return api("/categories");
}

export function fetchProducts(params = {}) {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "" && value !== "all") {
      query.set(key, String(value));
    }
  });
  const qs = query.toString();
  return api(qs ? `/products?${qs}` : "/products");
}

export function createProduct(payload) {
  return api("/products", { method: "POST", body: payload });
}

export function updateProduct(id, payload) {
  return api(`/products/${id}`, { method: "PUT", body: payload });
}

export function deleteProduct(id) {
  return api(`/products/${id}`, { method: "DELETE" });
}

export function fetchCart() {
  return api("/cart");
}

export function addCartItem(payload) {
  return api("/cart", { method: "POST", body: payload });
}

export function updateCartItemQty(id, qty) {
  return api(`/cart/${id}`, { method: "PUT", body: { qty } });
}

export function removeCartItem(id) {
  return api(`/cart/${id}`, { method: "DELETE" });
}

export function clearCartApi() {
  return api("/cart", { method: "DELETE" });
}

export function placeOrder(payload) {
  return api("/orders", { method: "POST", body: payload });
}

export function fetchMyOrders() {
  return api("/orders/my");
}

export function fetchAllOrders(status) {
  const qs = status && status !== "all" ? `?status=${encodeURIComponent(status)}` : "";
  return api(`/orders${qs}`);
}

export function updateOrderStatus(id, status) {
  return api(`/orders/${id}/status`, { method: "PATCH", body: { status } });
}

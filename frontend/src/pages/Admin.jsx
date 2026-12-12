import { useEffect, useState } from "react";
import Container from "../components/layout/Container";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import Alert from "../components/ui/Alert";
import {
  createProduct,
  deleteProduct,
  fetchAllOrders,
  fetchCategories,
  fetchProducts,
  updateOrderStatus,
} from "../api/store";

const ORDER_STATUSES = [
  "pending",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
];

export default function Admin() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [message, setMessage] = useState({ type: "success", text: "" });
  const [form, setForm] = useState({
    name: "",
    category_id: "",
    material: "Gold",
    brand: "Royal Atelier",
    variant: "ring",
    price: "",
    stock: "",
    description: "",
  });

  async function loadAll() {
    try {
      const [prodData, catData, orderData] = await Promise.all([
        fetchProducts(),
        fetchCategories(),
        fetchAllOrders(),
      ]);
      setProducts(prodData.products || []);
      setCategories(catData.categories || []);
      setOrders(orderData.orders || []);
    } catch (err) {
      setMessage({
        type: "error",
        text: err.message || "Failed to load admin data",
      });
    }
  }

  useEffect(() => {
    let active = true;
    Promise.all([fetchProducts(), fetchCategories(), fetchAllOrders()])
      .then(([prodData, catData, orderData]) => {
        if (!active) return;
        setProducts(prodData.products || []);
        setCategories(catData.categories || []);
        setOrders(orderData.orders || []);
      })
      .catch((err) => {
        if (!active) return;
        setMessage({
          type: "error",
          text: err.message || "Failed to load admin data",
        });
      });

    return () => {
      active = false;
    };
  }, []);

  async function handleCreateProduct(e) {
    e.preventDefault();
    setMessage({ type: "success", text: "" });
    try {
      await createProduct({
        name: form.name,
        category_id: form.category_id ? Number(form.category_id) : null,
        material: form.material,
        brand: form.brand,
        variant: form.variant,
        price: Number(form.price),
        stock: Number(form.stock),
        description: form.description,
      });
      setForm({
        name: "",
        category_id: "",
        material: "Gold",
        brand: "Royal Atelier",
        variant: "ring",
        price: "",
        stock: "",
        description: "",
      });
      setMessage({ type: "success", text: "Product added successfully." });
      await loadAll();
    } catch (err) {
      setMessage({ type: "error", text: err.message });
    }
  }

  async function handleDeleteProduct(id) {
    try {
      await deleteProduct(id);
      setMessage({ type: "success", text: "Product removed." });
      await loadAll();
    } catch (err) {
      setMessage({ type: "error", text: err.message });
    }
  }

  async function handleStatusChange(orderId, status) {
    try {
      await updateOrderStatus(orderId, status);
      setMessage({
        type: "success",
        text: `Order #${orderId} updated to ${status}.`,
      });
      await loadAll();
    } catch (err) {
      setMessage({ type: "error", text: err.message });
    }
  }

  return (
    <section className="py-10">
      <Container className="space-y-8">
        <div>
          <h1 className="font-serif text-3xl font-bold text-[#1a154b]">
            Admin Management
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage jewelry inventory and customer order statuses.
          </p>
        </div>

        <Alert type={message.type}>{message.text}</Alert>

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Add Product Form */}
          <form
            onSubmit={handleCreateProduct}
            className="space-y-3.5 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-4"
          >
            <h2 className="font-serif text-xl font-bold text-[#1a154b]">
              Add New Product
            </h2>
            <Input
              id="prod-name"
              label="Product name"
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              required
            />
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-slate-500">
                Category
              </label>
              <select
                value={form.category_id}
                onChange={(e) =>
                  setForm((p) => ({ ...p, category_id: e.target.value }))
                }
                className="min-h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm"
              >
                <option value="">Select category</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Input
                id="prod-material"
                label="Material"
                value={form.material}
                onChange={(e) =>
                  setForm((p) => ({ ...p, material: e.target.value }))
                }
              />
              <Input
                id="prod-brand"
                label="Brand"
                value={form.brand}
                onChange={(e) =>
                  setForm((p) => ({ ...p, brand: e.target.value }))
                }
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Input
                id="prod-price"
                type="number"
                label="Price ($)"
                value={form.price}
                onChange={(e) =>
                  setForm((p) => ({ ...p, price: e.target.value }))
                }
                required
              />
              <Input
                id="prod-stock"
                type="number"
                label="Stock"
                value={form.stock}
                onChange={(e) =>
                  setForm((p) => ({ ...p, stock: e.target.value }))
                }
                required
              />
            </div>
            <Input
              id="prod-desc"
              label="Description"
              value={form.description}
              onChange={(e) =>
                setForm((p) => ({ ...p, description: e.target.value }))
              }
            />
            <Button type="submit" variant="gold" className="w-full">
              Add Product
            </Button>
          </form>

          {/* Products & Orders Tables */}
          <div className="space-y-8 lg:col-span-8">
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="font-serif text-xl font-bold text-[#1a154b]">
                Products ({products.length})
              </h2>
              <div className="mt-4 divide-y divide-slate-100 text-xs">
                {products.map((prod) => (
                  <div
                    key={prod.id}
                    className="flex items-center justify-between py-3"
                  >
                    <div>
                      <p className="font-bold text-[#1a154b]">{prod.name}</p>
                      <p className="text-slate-500">
                        {prod.material} &middot; {prod.category_name || "Jewelry"} &middot; Stock: {prod.stock}
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="font-bold text-[#c29934]">
                        ${Number(prod.price).toLocaleString()}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDeleteProduct(prod.id)}
                        className="cursor-pointer font-semibold text-red-600 hover:underline"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="font-serif text-xl font-bold text-[#1a154b]">
                Customer Orders ({orders.length})
              </h2>
              <div className="mt-4 divide-y divide-slate-100 text-xs">
                {orders.map((order) => (
                  <div
                    key={order.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3"
                  >
                    <div>
                      <p className="font-bold text-[#1a154b]">
                        Order #{order.id} &middot; {order.customer_name}
                      </p>
                      <p className="text-slate-500">
                        ${Number(order.total).toLocaleString()} &middot;{" "}
                        {order.shipping_address}
                      </p>
                    </div>
                    <select
                      value={order.status}
                      onChange={(e) =>
                        handleStatusChange(order.id, e.target.value)
                      }
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold capitalize"
                    >
                      {ORDER_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

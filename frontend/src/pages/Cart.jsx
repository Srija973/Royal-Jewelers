import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Container from "../components/layout/Container";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import Alert from "../components/ui/Alert";
import { useAuth } from "../hooks/useAuth";
import { placeOrder } from "../api/store";

export default function Cart() {
  const {
    user,
    cartItems,
    cartSubtotal,
    updateCartQty,
    removeFromCart,
    clearCart,
    refreshCart,
  } = useAuth();
  const navigate = useNavigate();

  const [shipping, setShipping] = useState({
    shipping_name: user?.name || "",
    shipping_phone: user?.phone || "",
    shipping_address: user?.address || "",
    notes: "",
  });
  const [error, setError] = useState("");
  const [placing, setPlacing] = useState(false);

  async function handleCheckout(e) {
    e.preventDefault();
    setError("");

    if (!user) {
      navigate("/login", { state: { from: { pathname: "/cart" } } });
      return;
    }

    setPlacing(true);
    try {
      await placeOrder({
        shipping_name: shipping.shipping_name,
        shipping_phone: shipping.shipping_phone,
        shipping_address: shipping.shipping_address,
        notes: shipping.notes || undefined,
      });
      await refreshCart();
      navigate("/orders", {
        state: { orderSuccess: "Your Royal Jewelers order has been placed!" },
      });
    } catch (err) {
      setError(err.message || "Could not place order");
    } finally {
      setPlacing(false);
    }
  }

  return (
    <section className="py-10">
      <Container>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-serif text-3xl font-bold text-[#1a154b]">
              Shopping Cart
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Review your selected jewelry pieces and enter delivery details.
            </p>
          </div>
          <Button as={Link} to="/dashboard" variant="outline">
            Continue Shopping
          </Button>
        </div>

        {cartItems.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-10 text-center">
            <p className="text-sm text-slate-600">Your shopping cart is empty.</p>
            <Button as={Link} to="/dashboard" variant="gold" className="mt-4">
              Browse Jewelry
            </Button>
          </div>
        ) : (
          <div className="mt-8 grid gap-8 lg:grid-cols-12">
            {/* Cart items list */}
            <div className="space-y-4 lg:col-span-7">
              {cartItems.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center"
                >
                  <div>
                    <h2 className="text-base font-bold text-[#1a154b]">
                      {item.product_name}
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-500">
                      ${Number(item.unit_price).toLocaleString()} each
                      {item.size ? ` · Size ${item.size}` : ""}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="flex items-center rounded-lg border border-slate-200">
                      <button
                        type="button"
                        onClick={() =>
                          item.qty > 1
                            ? updateCartQty(item.id, item.qty - 1)
                            : removeFromCart(item.id)
                        }
                        className="cursor-pointer px-3 py-1.5 text-sm font-bold text-[#1a154b] hover:bg-slate-50"
                      >
                        -
                      </button>
                      <span className="px-3 text-sm font-semibold">
                        {item.qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.id, item.qty + 1)}
                        className="cursor-pointer px-3 py-1.5 text-sm font-bold text-[#1a154b] hover:bg-slate-50"
                      >
                        +
                      </button>
                    </div>

                    <span className="min-w-20 text-right text-sm font-bold text-[#c29934]">
                      ${Number(item.line_total).toLocaleString()}
                    </span>

                    <button
                      type="button"
                      onClick={() => removeFromCart(item.id)}
                      className="cursor-pointer text-xs font-medium text-red-600 hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={clearCart}
                  className="cursor-pointer text-xs font-semibold text-slate-500 hover:text-red-600"
                >
                  Clear entire cart
                </button>
              </div>
            </div>

            {/* Checkout form */}
            <div className="lg:col-span-5">
              <form
                onSubmit={handleCheckout}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs"
              >
                <h2 className="font-serif text-xl font-bold text-[#1a154b]">
                  Order Summary
                </h2>
                <div className="mt-4 flex items-center justify-between border-b border-slate-200 pb-4 text-sm">
                  <span className="text-slate-600">Insured Delivery</span>
                  <span className="font-semibold text-emerald-700">Free</span>
                </div>
                <div className="mt-4 flex items-center justify-between text-base font-bold">
                  <span>Total</span>
                  <span className="text-[#c29934]">
                    ${Number(cartSubtotal).toLocaleString()}
                  </span>
                </div>

                <div className="mt-6 space-y-3.5">
                  <Alert type="error">{error}</Alert>

                  <Input
                    id="shipping_name"
                    label="Recipient name"
                    placeholder="Full name"
                    value={shipping.shipping_name}
                    onChange={(e) =>
                      setShipping((p) => ({
                        ...p,
                        shipping_name: e.target.value,
                      }))
                    }
                    required
                  />
                  <Input
                    id="shipping_phone"
                    label="Phone number"
                    placeholder="e.g. 9800000000"
                    value={shipping.shipping_phone}
                    onChange={(e) =>
                      setShipping((p) => ({
                        ...p,
                        shipping_phone: e.target.value,
                      }))
                    }
                    required
                  />
                  <Input
                    id="shipping_address"
                    label="Delivery address"
                    placeholder="Street, City"
                    value={shipping.shipping_address}
                    onChange={(e) =>
                      setShipping((p) => ({
                        ...p,
                        shipping_address: e.target.value,
                      }))
                    }
                    required
                  />
                  <Input
                    id="notes"
                    label="Order notes (optional)"
                    placeholder="Gift wrap or delivery note"
                    value={shipping.notes}
                    onChange={(e) =>
                      setShipping((p) => ({ ...p, notes: e.target.value }))
                    }
                  />
                </div>

                <Button
                  type="submit"
                  variant="gold"
                  disabled={placing}
                  className="mt-6 w-full"
                >
                  {user
                    ? placing
                      ? "Placing Order..."
                      : "Place Order"
                    : "Sign in to Place Order"}
                </Button>
              </form>
            </div>
          </div>
        )}
      </Container>
    </section>
  );
}

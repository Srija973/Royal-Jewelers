import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import Container from "../components/layout/Container";
import Button from "../components/ui/Button";
import Alert from "../components/ui/Alert";
import { fetchMyOrders } from "../api/store";

const STATUS_BADGE = {
  pending: "bg-amber-50 text-amber-700 border-amber-200",
  processing: "bg-blue-50 text-blue-700 border-blue-200",
  shipped: "bg-indigo-50 text-indigo-700 border-indigo-200",
  delivered: "bg-emerald-50 text-emerald-700 border-emerald-200",
  cancelled: "bg-red-50 text-red-700 border-red-200",
};

export default function Orders() {
  const location = useLocation();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const orderSuccess = location.state?.orderSuccess || "";

  useEffect(() => {
    let active = true;
    fetchMyOrders()
      .then((data) => {
        if (active) setOrders(Array.isArray(data?.orders) ? data.orders : []);
      })
      .catch((err) => {
        if (active) setError(err.message || "Could not load orders");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="py-10">
      <Container>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-serif text-3xl font-bold text-[#1a154b]">
              My Orders
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Track your Royal Jewelers purchases and delivery status.
            </p>
          </div>
          <Button as={Link} to="/dashboard" variant="outline">
            Back to Shop
          </Button>
        </div>

        <div className="mt-6 space-y-4">
          <Alert type="success">{orderSuccess}</Alert>
          <Alert type="error">{error}</Alert>
        </div>

        {loading ? (
          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
            Loading your orders...
          </div>
        ) : orders.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-10 text-center">
            <p className="text-sm text-slate-600">
              You haven&apos;t placed any orders yet.
            </p>
            <Button as={Link} to="/dashboard" variant="gold" className="mt-4">
              Explore Collection
            </Button>
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            {orders.map((order) => (
              <div
                key={order.id}
                className="rounded-2xl border border-slate-200 bg-white p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <div>
                    <p className="text-sm font-bold text-[#1a154b]">
                      Order #{order.id}
                    </p>
                    <p className="text-xs text-slate-500">
                      Placed on{" "}
                      {new Date(order.order_date).toLocaleDateString()} &middot;
                      Ship to {order.shipping_name} ({order.shipping_address})
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className={`rounded-full border px-3 py-1 text-xs font-semibold capitalize ${
                        STATUS_BADGE[order.status] || STATUS_BADGE.pending
                      }`}
                    >
                      {order.status}
                    </span>
                    <span className="text-base font-bold text-[#c29934]">
                      ${Number(order.total).toLocaleString()}
                    </span>
                  </div>
                </div>

                <ul className="mt-4 divide-y divide-slate-100 text-xs">
                  {order.items?.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center justify-between py-2"
                    >
                      <span className="font-medium text-slate-700">
                        {item.product_name} &times; {item.qty}
                        {item.size ? ` (Size ${item.size})` : ""}
                      </span>
                      <span className="font-semibold text-[#1a154b]">
                        ${Number(item.line_total).toLocaleString()}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </Container>
    </section>
  );
}

import pool from "../config/db.js";
import { AppError } from "../utils/AppError.js";
import { findItemsByOrderIds } from "./orderItemModel.js";

export async function createOrdersTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS orders (
      id SERIAL PRIMARY KEY,
      customer_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      total NUMERIC(10, 2) NOT NULL CHECK (total >= 0),
      status VARCHAR(20) NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'processing', 'shipped', 'delivered', 'cancelled')),
      shipping_name VARCHAR(100) NOT NULL,
      shipping_phone VARCHAR(30) NOT NULL,
      shipping_address TEXT NOT NULL,
      notes TEXT,
      order_date TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);
}

function attachItemsToOrders(orders, items) {
  const byOrderId = new Map();
  for (const item of items) {
    if (!byOrderId.has(item.order_id)) {
      byOrderId.set(item.order_id, []);
    }
    byOrderId.get(item.order_id).push(item);
  }
  return orders.map((order) => ({
    ...order,
    items: byOrderId.get(order.id) || [],
  }));
}

export async function findOrdersByCustomerId(customerId) {
  const result = await pool.query(
    `SELECT
       id,
       customer_id,
       total::float AS total,
       status,
       shipping_name,
       shipping_phone,
       shipping_address,
       notes,
       order_date
     FROM orders
     WHERE customer_id = $1
     ORDER BY order_date DESC, id DESC`,
    [customerId],
  );
  const items = await findItemsByOrderIds(result.rows.map((o) => o.id));
  return attachItemsToOrders(result.rows, items);
}

export async function findAllOrders({ status } = {}) {
  const params = [];
  let whereClause = "";

  if (status) {
    params.push(status);
    whereClause = "WHERE o.status = $1";
  }

  const result = await pool.query(
    `SELECT
       o.id,
       o.customer_id,
       u.name AS customer_name,
       u.email AS customer_email,
       o.total::float AS total,
       o.status,
       o.shipping_name,
       o.shipping_phone,
       o.shipping_address,
       o.notes,
       o.order_date
     FROM orders o
     JOIN users u ON u.id = o.customer_id
     ${whereClause}
     ORDER BY o.order_date DESC, o.id DESC`,
    params,
  );
  const items = await findItemsByOrderIds(result.rows.map((o) => o.id));
  return attachItemsToOrders(result.rows, items);
}

export async function findOrderById(orderId) {
  const result = await pool.query(
    `SELECT
       o.id,
       o.customer_id,
       u.name AS customer_name,
       u.email AS customer_email,
       o.total::float AS total,
       o.status,
       o.shipping_name,
       o.shipping_phone,
       o.shipping_address,
       o.notes,
       o.order_date
     FROM orders o
     JOIN users u ON u.id = o.customer_id
     WHERE o.id = $1`,
    [orderId],
  );
  if (result.rowCount === 0) {
    return null;
  }
  const items = await findItemsByOrderIds([orderId]);
  return { ...result.rows[0], items };
}

export async function placeOrderTransaction({
  customerId,
  shippingName,
  shippingPhone,
  shippingAddress,
  notes = null,
  explicitItems = null,
}) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    let requestedItems;
    const usingCart = !explicitItems;

    if (usingCart) {
      const cartRes = await client.query(
        `SELECT product_id, qty, size
         FROM cart_items
         WHERE customer_id = $1
         ORDER BY id ASC`,
        [customerId],
      );
      requestedItems = cartRes.rows;
      if (requestedItems.length === 0) {
        throw new AppError("Your shopping cart is empty", 400);
      }
    } else {
      requestedItems = explicitItems.map((item) => ({
        product_id: Number(item.product_id),
        qty: Number(item.qty),
        size: typeof item.size === "string" ? item.size.trim() : "",
      }));
    }

    // Aggregate quantities per product_id for accurate stock locking and validation
    const productIds = [...new Set(requestedItems.map((i) => i.product_id))];
    const productsRes = await client.query(
      `SELECT id, name, price::float AS price, stock, sizes
       FROM products
       WHERE id = ANY($1::int[])
       FOR UPDATE`,
      [productIds],
    );

    const productMap = new Map(productsRes.rows.map((p) => [p.id, p]));
    const requestedTotalsByProduct = new Map();

    for (const item of requestedItems) {
      const product = productMap.get(item.product_id);
      if (!product) {
        throw new AppError(`Product #${item.product_id} not found`, 404);
      }

      const availableSizes = Array.isArray(product.sizes) ? product.sizes : [];
      if (item.size && availableSizes.length > 0 && !availableSizes.includes(item.size)) {
        throw new AppError(
          `Invalid size "${item.size}" for "${product.name}". Available sizes: ${availableSizes.join(", ")}`,
          400,
        );
      }

      const prevQty = requestedTotalsByProduct.get(item.product_id) || 0;
      requestedTotalsByProduct.set(item.product_id, prevQty + item.qty);
    }

    for (const [productId, totalQty] of requestedTotalsByProduct.entries()) {
      const product = productMap.get(productId);
      if (product.stock < totalQty) {
        throw new AppError(
          `Insufficient stock for "${product.name}" (available: ${product.stock}, requested: ${totalQty})`,
          400,
        );
      }
    }

    // Compute authoritative total from DB prices and decrement stock
    let total = 0;
    for (const item of requestedItems) {
      const product = productMap.get(item.product_id);
      total += product.price * item.qty;
    }
    total = Math.round(total * 100) / 100;

    for (const [productId, totalQty] of requestedTotalsByProduct.entries()) {
      await client.query(
        "UPDATE products SET stock = stock - $1, updated_at = NOW() WHERE id = $2",
        [totalQty, productId],
      );
    }

    const orderRes = await client.query(
      `INSERT INTO orders (customer_id, total, shipping_name, shipping_phone, shipping_address, notes)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id`,
      [customerId, total, shippingName, shippingPhone, shippingAddress, notes],
    );
    const orderId = orderRes.rows[0].id;

    for (const item of requestedItems) {
      const product = productMap.get(item.product_id);
      await client.query(
        `INSERT INTO order_items (order_id, product_id, qty, unit_price, size)
         VALUES ($1, $2, $3, $4, $5)`,
        [orderId, item.product_id, item.qty, product.price, item.size || ""],
      );
    }

    if (usingCart) {
      await client.query("DELETE FROM cart_items WHERE customer_id = $1", [
        customerId,
      ]);
    }

    await client.query("COMMIT");
    return findOrderById(orderId);
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

export async function updateOrderStatusTransaction(orderId, nextStatus) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const orderRes = await client.query(
      "SELECT id, status FROM orders WHERE id = $1 FOR UPDATE",
      [orderId],
    );

    if (orderRes.rowCount === 0) {
      throw new AppError("Order not found", 404);
    }

    const currentStatus = orderRes.rows[0].status;
    if (currentStatus === "cancelled" && nextStatus !== "cancelled") {
      throw new AppError("Cancelled orders cannot be reopened", 400);
    }

    // Restore stock when transitioning into cancelled for the first time
    if (nextStatus === "cancelled" && currentStatus !== "cancelled") {
      const itemsRes = await client.query(
        "SELECT product_id, qty FROM order_items WHERE order_id = $1",
        [orderId],
      );
      for (const item of itemsRes.rows) {
        await client.query(
          "UPDATE products SET stock = stock + $1, updated_at = NOW() WHERE id = $2",
          [item.qty, item.product_id],
        );
      }
    }

    await client.query("UPDATE orders SET status = $1 WHERE id = $2", [
      nextStatus,
      orderId,
    ]);

    await client.query("COMMIT");
    return findOrderById(orderId);
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

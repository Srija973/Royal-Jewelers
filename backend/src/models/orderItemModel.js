import pool from "../config/db.js";

export async function createOrderItemsTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS order_items (
      id SERIAL PRIMARY KEY,
      order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
      qty INTEGER NOT NULL CHECK (qty > 0),
      unit_price NUMERIC(10, 2) NOT NULL CHECK (unit_price >= 0),
      size VARCHAR(20) NOT NULL DEFAULT ''
    )
  `);
}

export async function findItemsByOrderIds(orderIds, client = pool) {
  if (!orderIds || orderIds.length === 0) {
    return [];
  }
  const result = await client.query(
    `SELECT
       oi.id,
       oi.order_id,
       oi.product_id,
       oi.qty,
       oi.unit_price::float AS unit_price,
       oi.size,
       (oi.qty * oi.unit_price)::float AS line_total,
       p.name AS product_name,
       p.image_url
     FROM order_items oi
     JOIN products p ON p.id = oi.product_id
     WHERE oi.order_id = ANY($1::int[])
     ORDER BY oi.id ASC`,
    [orderIds],
  );
  return result.rows;
}

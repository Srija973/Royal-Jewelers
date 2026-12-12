import pool from "../config/db.js";

export async function createCartItemsTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS cart_items (
      id SERIAL PRIMARY KEY,
      customer_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      size VARCHAR(20) NOT NULL DEFAULT '',
      qty INTEGER NOT NULL CHECK (qty > 0),
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      UNIQUE (customer_id, product_id, size)
    )
  `);
}

export async function findCartByCustomerId(customerId, client = pool) {
  const result = await client.query(
    `SELECT
       ci.id,
       ci.customer_id,
       ci.product_id,
       ci.size,
       ci.qty,
       ci.created_at,
       p.name AS product_name,
       p.price::float AS unit_price,
       p.stock,
       p.image_url,
       p.sizes AS available_sizes,
       c.name AS category_name,
       (ci.qty * p.price)::float AS line_total
     FROM cart_items ci
     JOIN products p ON p.id = ci.product_id
     LEFT JOIN categories c ON c.id = p.category_id
     WHERE ci.customer_id = $1
     ORDER BY ci.created_at ASC, ci.id ASC`,
    [customerId],
  );
  return result.rows;
}

export async function findCartItemByProductAndSize(customerId, productId, size = "") {
  const result = await pool.query(
    `SELECT * FROM cart_items
     WHERE customer_id = $1 AND product_id = $2 AND size = $3`,
    [customerId, productId, size],
  );
  return result.rows[0] || null;
}

export async function findCartItemById(id, customerId) {
  const result = await pool.query(
    `SELECT ci.*, p.stock, p.name AS product_name
     FROM cart_items ci
     JOIN products p ON p.id = ci.product_id
     WHERE ci.id = $1 AND ci.customer_id = $2`,
    [id, customerId],
  );
  return result.rows[0] || null;
}

export async function upsertCartItem({ customerId, productId, size = "", qty }) {
  const result = await pool.query(
    `INSERT INTO cart_items (customer_id, product_id, size, qty)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (customer_id, product_id, size)
     DO UPDATE SET qty = cart_items.qty + EXCLUDED.qty
     RETURNING id`,
    [customerId, productId, size, qty],
  );
  return findCartItemById(result.rows[0].id, customerId);
}

export async function updateCartItemQty(id, customerId, qty) {
  const result = await pool.query(
    `UPDATE cart_items
     SET qty = $1
     WHERE id = $2 AND customer_id = $3
     RETURNING id`,
    [qty, id, customerId],
  );
  if (result.rowCount === 0) {
    return null;
  }
  return findCartItemById(id, customerId);
}

export async function deleteCartItem(id, customerId) {
  const result = await pool.query(
    `DELETE FROM cart_items
     WHERE id = $1 AND customer_id = $2
     RETURNING id`,
    [id, customerId],
  );
  return result.rows[0] || null;
}

export async function clearCart(customerId, client = pool) {
  await client.query("DELETE FROM cart_items WHERE customer_id = $1", [
    customerId,
  ]);
}

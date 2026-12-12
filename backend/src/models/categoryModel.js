import pool from "../config/db.js";

export async function createCategoriesTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS categories (
      id SERIAL PRIMARY KEY,
      name VARCHAR(100) UNIQUE NOT NULL,
      description TEXT,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);
}

export async function findAllCategories() {
  const result = await pool.query(`
    SELECT
      c.id,
      c.name,
      c.description,
      c.created_at,
      COUNT(p.id)::int AS product_count
    FROM categories c
    LEFT JOIN products p ON p.category_id = c.id
    GROUP BY c.id
    ORDER BY c.name ASC
  `);
  return result.rows;
}

export async function findCategoryById(id) {
  const result = await pool.query(
    `SELECT
       c.id,
       c.name,
       c.description,
       c.created_at,
       COUNT(p.id)::int AS product_count
     FROM categories c
     LEFT JOIN products p ON p.category_id = c.id
     WHERE c.id = $1
     GROUP BY c.id`,
    [id],
  );
  return result.rows[0] || null;
}

export async function findCategoryByName(name) {
  const result = await pool.query(
    "SELECT * FROM categories WHERE LOWER(name) = LOWER($1)",
    [name],
  );
  return result.rows[0] || null;
}

export async function createCategory({ name, description = null }) {
  const result = await pool.query(
    `INSERT INTO categories (name, description)
     VALUES ($1, $2)
     RETURNING id, name, description, created_at`,
    [name, description],
  );
  return result.rows[0];
}

export async function updateCategory(id, { name, description }) {
  const result = await pool.query(
    `UPDATE categories
     SET name = $1, description = $2
     WHERE id = $3
     RETURNING id, name, description, created_at`,
    [name, description ?? null, id],
  );
  return result.rows[0] || null;
}

export async function deleteCategory(id) {
  const result = await pool.query(
    "DELETE FROM categories WHERE id = $1 RETURNING id, name",
    [id],
  );
  return result.rows[0] || null;
}

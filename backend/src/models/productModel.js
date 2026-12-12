import pool from "../config/db.js";

export async function createProductsTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS products (
      id SERIAL PRIMARY KEY,
      category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
      name VARCHAR(150) NOT NULL,
      description TEXT,
      price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
      stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
      image_url TEXT,
      sizes JSONB NOT NULL DEFAULT '[]'::jsonb,
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);
}

const SORT_OPTIONS = {
  newest: "p.created_at DESC, p.id DESC",
  price_asc: "p.price ASC, p.id ASC",
  price_desc: "p.price DESC, p.id DESC",
  name_asc: "p.name ASC, p.id ASC",
};

export async function findAllProducts({
  search,
  categoryId,
  minPrice,
  maxPrice,
  inStock,
  sort = "newest",
} = {}) {
  const conditions = [];
  const params = [];

  if (search) {
    params.push(`%${search}%`);
    conditions.push(
      `(p.name ILIKE $${params.length} OR COALESCE(p.description, '') ILIKE $${params.length} OR COALESCE(c.name, '') ILIKE $${params.length})`,
    );
  }

  if (categoryId) {
    params.push(categoryId);
    conditions.push(`p.category_id = $${params.length}`);
  }

  if (minPrice !== undefined && minPrice !== null) {
    params.push(minPrice);
    conditions.push(`p.price >= $${params.length}`);
  }

  if (maxPrice !== undefined && maxPrice !== null) {
    params.push(maxPrice);
    conditions.push(`p.price <= $${params.length}`);
  }

  if (inStock) {
    conditions.push("p.stock > 0");
  }

  const whereClause =
    conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  const orderBy = SORT_OPTIONS[sort] || SORT_OPTIONS.newest;

  const result = await pool.query(
    `SELECT
       p.id,
       p.category_id,
       c.name AS category_name,
       p.name,
       p.description,
       p.price::float AS price,
       p.stock,
       p.image_url,
       p.sizes,
       p.created_at,
       p.updated_at
     FROM products p
     LEFT JOIN categories c ON c.id = p.category_id
     ${whereClause}
     ORDER BY ${orderBy}`,
    params,
  );

  return result.rows;
}

export async function findProductById(id) {
  const result = await pool.query(
    `SELECT
       p.id,
       p.category_id,
       c.name AS category_name,
       p.name,
       p.description,
       p.price::float AS price,
       p.stock,
       p.image_url,
       p.sizes,
       p.created_at,
       p.updated_at
     FROM products p
     LEFT JOIN categories c ON c.id = p.category_id
     WHERE p.id = $1`,
    [id],
  );
  return result.rows[0] || null;
}

export async function createProduct({
  categoryId = null,
  name,
  description = null,
  price,
  stock = 0,
  imageUrl = null,
  sizes = [],
}) {
  const result = await pool.query(
    `INSERT INTO products (category_id, name, description, price, stock, image_url, sizes)
     VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb)
     RETURNING id`,
    [categoryId, name, description, price, stock, imageUrl, JSON.stringify(sizes)],
  );
  return findProductById(result.rows[0].id);
}

export async function updateProduct(id, fields) {
  const columnMap = {
    category_id: "category_id",
    name: "name",
    description: "description",
    price: "price",
    stock: "stock",
    image_url: "image_url",
  };

  const updates = [];
  const values = [];

  for (const [key, col] of Object.entries(columnMap)) {
    if (fields[key] !== undefined) {
      values.push(fields[key]);
      updates.push(`${col} = $${values.length}`);
    }
  }

  if (fields.sizes !== undefined) {
    values.push(JSON.stringify(fields.sizes));
    updates.push(`sizes = $${values.length}::jsonb`);
  }

  if (updates.length === 0) {
    return findProductById(id);
  }

  updates.push("updated_at = NOW()");
  values.push(id);

  const result = await pool.query(
    `UPDATE products
     SET ${updates.join(", ")}
     WHERE id = $${values.length}
     RETURNING id`,
    values,
  );

  if (result.rowCount === 0) {
    return null;
  }

  return findProductById(result.rows[0].id);
}

export async function deleteProduct(id) {
  const result = await pool.query(
    "DELETE FROM products WHERE id = $1 RETURNING id, name",
    [id],
  );
  return result.rows[0] || null;
}

import pool from "../config/db.js";

export async function createUsersTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      email VARCHAR(255) UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role VARCHAR(20) NOT NULL DEFAULT 'customer'
        CHECK (role IN ('admin', 'customer')),
      phone VARCHAR(30),
      address TEXT,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);
}

const PUBLIC_COLUMNS = "id, name, email, role, phone, address, created_at";

export async function findByEmail(email) {
  const result = await pool.query("SELECT * FROM users WHERE email = $1", [
    email,
  ]);
  return result.rows[0] || null;
}

export async function findById(id) {
  const result = await pool.query(
    `SELECT ${PUBLIC_COLUMNS} FROM users WHERE id = $1`,
    [id],
  );
  return result.rows[0] || null;
}

export async function createUser({
  name,
  email,
  passwordHash,
  role = "customer",
  phone = null,
  address = null,
}) {
  const result = await pool.query(
    `INSERT INTO users (name, email, password_hash, role, phone, address)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING ${PUBLIC_COLUMNS}`,
    [name, email, passwordHash, role, phone, address],
  );
  return result.rows[0];
}

export async function updateUserProfile(id, { name, phone, address }) {
  const fields = [];
  const values = [];

  if (name !== undefined) {
    values.push(name);
    fields.push(`name = $${values.length}`);
  }
  if (phone !== undefined) {
    values.push(phone);
    fields.push(`phone = $${values.length}`);
  }
  if (address !== undefined) {
    values.push(address);
    fields.push(`address = $${values.length}`);
  }

  if (fields.length === 0) {
    return findById(id);
  }

  values.push(id);
  const result = await pool.query(
    `UPDATE users
     SET ${fields.join(", ")}
     WHERE id = $${values.length}
     RETURNING ${PUBLIC_COLUMNS}`,
    values,
  );
  return result.rows[0] || null;
}

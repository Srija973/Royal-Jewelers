import "dotenv/config";
import pool from "../config/db.js";

try {
  await pool.query(`
    DROP TABLE IF EXISTS order_items CASCADE;
    DROP TABLE IF EXISTS orders CASCADE;
    DROP TABLE IF EXISTS cart_items CASCADE;
    DROP TABLE IF EXISTS products CASCADE;
    DROP TABLE IF EXISTS categories CASCADE;
    DROP TABLE IF EXISTS users CASCADE;
  `);
  console.log("All Royal Jewelers tables dropped. Restart the server or run seed to recreate.");
} finally {
  await pool.end();
}

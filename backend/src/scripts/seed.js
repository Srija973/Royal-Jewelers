import "dotenv/config";
import bcrypt from "bcryptjs";
import pool from "../config/db.js";
import { initDb } from "../config/initDb.js";
import { findByEmail, createUser } from "../models/userModel.js";
import {
  sampleCategories as CATEGORIES,
  sampleProducts as PRODUCTS,
} from "../data/jewelryData.js";

async function seed() {
  try {
    await initDb();

    const adminEmail = (
      process.env.SEED_ADMIN_EMAIL || "admin@royaljewelers.com"
    ).toLowerCase();
    const adminName = process.env.SEED_ADMIN_NAME || "Royal Admin";
    const adminPassword = process.env.SEED_ADMIN_PASSWORD || "Admin@1234";

    const existingAdmin = await findByEmail(adminEmail);
    if (!existingAdmin) {
      const passwordHash = await bcrypt.hash(adminPassword, 10);
      await createUser({
        name: adminName,
        email: adminEmail,
        passwordHash,
        role: "admin",
      });
      console.log(`Seeded admin user: ${adminEmail}`);
    } else {
      console.log(`Admin user already exists: ${adminEmail}`);
    }

    const categoryMap = new Map();
    for (const cat of CATEGORIES) {
      const res = await pool.query(
        `INSERT INTO categories (name, description)
         VALUES ($1, $2)
         ON CONFLICT (name) DO UPDATE SET description = EXCLUDED.description
         RETURNING id, name`,
        [cat.name, cat.description],
      );
      categoryMap.set(res.rows[0].name, res.rows[0].id);
    }
    console.log(`Seeded ${categoryMap.size} categories`);

    for (const prod of PRODUCTS) {
      const existingProd = await pool.query(
        "SELECT id FROM products WHERE LOWER(name) = LOWER($1)",
        [prod.name],
      );
      if (existingProd.rowCount === 0) {
        await pool.query(
          `INSERT INTO products (category_id, name, description, material, brand, variant, price, stock, image_url, sizes)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10::jsonb)`,
          [
            categoryMap.get(prod.category) || null,
            prod.name,
            prod.description,
            prod.material,
            prod.brand,
            prod.variant,
            prod.price,
            prod.stock,
            prod.image_url,
            JSON.stringify(prod.sizes),
          ],
        );
      }
    }
    console.log("Seeded Royal Jewelers products");
  } finally {
    await pool.end();
  }
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});

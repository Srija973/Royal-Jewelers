import "dotenv/config";
import bcrypt from "bcryptjs";
import pool from "../config/db.js";
import { initDb } from "../config/initDb.js";
import { findByEmail, createUser } from "../models/userModel.js";

const CATEGORIES = [
  { name: "Rings", description: "Gold, silver, and gemstone rings for daily and occasion wear." },
  { name: "Necklaces", description: "Pearl, gold, and pendant necklaces." },
  { name: "Bracelets", description: "Delicate chains, bangles, and silver bracelets." },
  { name: "Earrings", description: "Studs, hoops, and drop earrings." },
  { name: "Accessories", description: "Brooches, anklets, and jewelry care accessories." },
];

const PRODUCTS = [
  {
    category: "Rings",
    name: "Gold Ring",
    description: "A simple ring for daily wear.",
    price: 120.0,
    stock: 25,
    image_url: "/images/gold-ring.jpg",
    sizes: ["6", "7", "8", "9"],
  },
  {
    category: "Necklaces",
    name: "Pearl Necklace",
    description: "Classic freshwater pearl strand necklace for timeless elegance.",
    price: 180.0,
    stock: 15,
    image_url: "/images/pearl-necklace.jpg",
    sizes: ["16in", "18in", "20in"],
  },
  {
    category: "Bracelets",
    name: "Silver Bracelet",
    description: "Polished sterling silver link bracelet for everyday styling.",
    price: 95.0,
    stock: 30,
    image_url: "/images/silver-bracelet.jpg",
    sizes: ["S", "M", "L"],
  },
  {
    category: "Earrings",
    name: "Crystal Stud Earrings",
    description: "Minimalist sparkling stud earrings crafted in hypoallergenic alloy.",
    price: 65.0,
    stock: 40,
    image_url: "/images/crystal-studs.jpg",
    sizes: [],
  },
  {
    category: "Accessories",
    name: "Royal Charm Anklet",
    description: "Adjustable gold-plated anklet with delicate charm accents.",
    price: 55.0,
    stock: 20,
    image_url: "/images/royal-anklet.jpg",
    sizes: ["One Size"],
  },
];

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
          `INSERT INTO products (category_id, name, description, price, stock, image_url, sizes)
           VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb)`,
          [
            categoryMap.get(prod.category) || null,
            prod.name,
            prod.description,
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

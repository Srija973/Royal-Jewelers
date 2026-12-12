import { ensureDatabase, testConnection } from "./db.js";
import { createUsersTable } from "../models/userModel.js";
import { createCategoriesTable } from "../models/categoryModel.js";
import { createProductsTable } from "../models/productModel.js";
import { createCartItemsTable } from "../models/cartModel.js";
import { createOrdersTable } from "../models/orderModel.js";
import { createOrderItemsTable } from "../models/orderItemModel.js";

export async function initDb() {
  await ensureDatabase();
  await testConnection();
  await createUsersTable();
  await createCategoriesTable();
  await createProductsTable();
  await createCartItemsTable();
  await createOrdersTable();
  await createOrderItemsTable();
}

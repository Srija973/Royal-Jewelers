import { AppError } from "../utils/AppError.js";
import {
  parsePositiveInt,
  validateCartAdd,
  validateCartQty,
} from "../utils/validator.js";
import { findProductById } from "../models/productModel.js";
import {
  findCartByCustomerId,
  findCartItemById,
  findCartItemByProductAndSize,
  upsertCartItem,
  updateCartItemQty,
  deleteCartItem,
  clearCart,
} from "../models/cartModel.js";

function formatCartResponse(items) {
  const subtotal =
    Math.round(items.reduce((sum, item) => sum + item.line_total, 0) * 100) / 100;
  const totalItems = items.reduce((sum, item) => sum + item.qty, 0);
  return { items, totalItems, subtotal };
}

export async function getCart(req, res) {
  const items = await findCartByCustomerId(req.userId);
  res.json(formatCartResponse(items));
}

export async function addToCart(req, res) {
  const error = validateCartAdd(req.body);
  if (error) {
    throw new AppError(error, 400);
  }

  const productId = parsePositiveInt(req.body.product_id);
  const qty = req.body.qty === undefined ? 1 : Number(req.body.qty);
  const size = typeof req.body.size === "string" ? req.body.size.trim() : "";

  const product = await findProductById(productId);
  if (!product) {
    throw new AppError("Product not found", 404);
  }

  const availableSizes = Array.isArray(product.sizes) ? product.sizes : [];
  if (size && availableSizes.length > 0 && !availableSizes.includes(size)) {
    throw new AppError(
      `Invalid size "${size}". Available sizes: ${availableSizes.join(", ")}`,
      400,
    );
  }

  const existingItem = await findCartItemByProductAndSize(
    req.userId,
    productId,
    size,
  );
  const newTotalQty = (existingItem ? existingItem.qty : 0) + qty;
  if (newTotalQty > product.stock) {
    throw new AppError(
      `Only ${product.stock} unit(s) of "${product.name}" in stock`,
      400,
    );
  }

  await upsertCartItem({
    customerId: req.userId,
    productId,
    size,
    qty,
  });

  const items = await findCartByCustomerId(req.userId);
  res.status(201).json({ message: "Added to cart", ...formatCartResponse(items) });
}

export async function updateCartItem(req, res) {
  const id = parsePositiveInt(req.params.id);
  if (!id) {
    throw new AppError("Invalid cart item ID", 400);
  }

  const error = validateCartQty(req.body);
  if (error) {
    throw new AppError(error, 400);
  }

  const item = await findCartItemById(id, req.userId);
  if (!item) {
    throw new AppError("Cart item not found", 404);
  }

  const qty = Number(req.body.qty);
  if (qty > item.stock) {
    throw new AppError(
      `Only ${item.stock} unit(s) of "${item.product_name}" in stock`,
      400,
    );
  }

  await updateCartItemQty(id, req.userId, qty);
  const items = await findCartByCustomerId(req.userId);
  res.json({ message: "Cart updated", ...formatCartResponse(items) });
}

export async function removeCartItem(req, res) {
  const id = parsePositiveInt(req.params.id);
  if (!id) {
    throw new AppError("Invalid cart item ID", 400);
  }

  const removed = await deleteCartItem(id, req.userId);
  if (!removed) {
    throw new AppError("Cart item not found", 404);
  }

  const items = await findCartByCustomerId(req.userId);
  res.json({ message: "Item removed from cart", ...formatCartResponse(items) });
}

export async function clearMyCart(req, res) {
  await clearCart(req.userId);
  res.json({ message: "Cart cleared", items: [], totalItems: 0, subtotal: 0 });
}

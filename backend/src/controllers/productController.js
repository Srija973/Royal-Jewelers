import { AppError } from "../utils/AppError.js";
import { parsePositiveInt, validateProduct } from "../utils/validator.js";
import { findCategoryById } from "../models/categoryModel.js";
import {
  findAllProducts,
  findProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} from "../models/productModel.js";

function normalizeSizes(sizes) {
  if (!Array.isArray(sizes)) return [];
  return [...new Set(sizes.map((s) => s.trim()).filter(Boolean))];
}

export async function getProducts(req, res) {
  const { search, category_id, material, brand, minPrice, maxPrice, inStock, sort } =
    req.query;

  let categoryId = null;
  if (category_id !== undefined && category_id !== "") {
    categoryId = parsePositiveInt(category_id);
    if (!categoryId) {
      throw new AppError("Invalid category_id filter", 400);
    }
  }

  let parsedMinPrice = null;
  if (minPrice !== undefined && minPrice !== "") {
    parsedMinPrice = Number(minPrice);
    if (Number.isNaN(parsedMinPrice) || parsedMinPrice < 0) {
      throw new AppError("minPrice must be a non-negative number", 400);
    }
  }

  let parsedMaxPrice = null;
  if (maxPrice !== undefined && maxPrice !== "") {
    parsedMaxPrice = Number(maxPrice);
    if (Number.isNaN(parsedMaxPrice) || parsedMaxPrice < 0) {
      throw new AppError("maxPrice must be a non-negative number", 400);
    }
  }

  const products = await findAllProducts({
    search: typeof search === "string" ? search.trim() : undefined,
    categoryId,
    material: typeof material === "string" ? material.trim() : undefined,
    brand: typeof brand === "string" ? brand.trim() : undefined,
    minPrice: parsedMinPrice,
    maxPrice: parsedMaxPrice,
    inStock: inStock === "true",
    sort: typeof sort === "string" ? sort : "newest",
  });

  res.json({ count: products.length, products });
}

export async function getProductById(req, res) {
  const id = parsePositiveInt(req.params.id);
  if (!id) {
    throw new AppError("Invalid product ID", 400);
  }

  const product = await findProductById(id);
  if (!product) {
    throw new AppError("Product not found", 404);
  }

  res.json({ product });
}

export async function createProductHandler(req, res) {
  const error = validateProduct(req.body, { partial: false });
  if (error) {
    throw new AppError(error, 400);
  }

  const categoryId = req.body.category_id
    ? parsePositiveInt(req.body.category_id)
    : null;
  if (categoryId) {
    const category = await findCategoryById(categoryId);
    if (!category) {
      throw new AppError("Category not found", 404);
    }
  }

  const product = await createProduct({
    categoryId,
    name: req.body.name.trim(),
    description:
      typeof req.body.description === "string"
        ? req.body.description.trim() || null
        : null,
    material:
      typeof req.body.material === "string" && req.body.material.trim()
        ? req.body.material.trim()
        : "Gold",
    brand:
      typeof req.body.brand === "string" && req.body.brand.trim()
        ? req.body.brand.trim()
        : "Royal Atelier",
    variant:
      typeof req.body.variant === "string" && req.body.variant.trim()
        ? req.body.variant.trim()
        : "ring",
    price: Number(req.body.price),
    stock: Number(req.body.stock),
    imageUrl:
      typeof req.body.image_url === "string"
        ? req.body.image_url.trim() || null
        : null,
    sizes: normalizeSizes(req.body.sizes),
  });

  res.status(201).json({ message: "Product created", product });
}

export async function updateProductHandler(req, res) {
  const id = parsePositiveInt(req.params.id);
  if (!id) {
    throw new AppError("Invalid product ID", 400);
  }

  const existing = await findProductById(id);
  if (!existing) {
    throw new AppError("Product not found", 404);
  }

  const error = validateProduct(req.body, { partial: true });
  if (error) {
    throw new AppError(error, 400);
  }

  const updates = {};
  if (req.body.category_id !== undefined) {
    if (req.body.category_id === null || req.body.category_id === "") {
      updates.category_id = null;
    } else {
      const catId = parsePositiveInt(req.body.category_id);
      const category = await findCategoryById(catId);
      if (!category) {
        throw new AppError("Category not found", 404);
      }
      updates.category_id = catId;
    }
  }

  if (req.body.name !== undefined) updates.name = req.body.name.trim();
  if (req.body.description !== undefined) {
    updates.description =
      req.body.description === null ? null : req.body.description.trim() || null;
  }
  if (req.body.material !== undefined) {
    updates.material =
      typeof req.body.material === "string" ? req.body.material.trim() || "Gold" : "Gold";
  }
  if (req.body.brand !== undefined) {
    updates.brand =
      typeof req.body.brand === "string"
        ? req.body.brand.trim() || "Royal Atelier"
        : "Royal Atelier";
  }
  if (req.body.variant !== undefined) {
    updates.variant =
      typeof req.body.variant === "string" ? req.body.variant.trim() || "ring" : "ring";
  }
  if (req.body.price !== undefined) updates.price = Number(req.body.price);
  if (req.body.stock !== undefined) updates.stock = Number(req.body.stock);
  if (req.body.image_url !== undefined) {
    updates.image_url =
      req.body.image_url === null ? null : req.body.image_url.trim() || null;
  }
  if (req.body.sizes !== undefined) {
    updates.sizes = normalizeSizes(req.body.sizes);
  }

  const product = await updateProduct(id, updates);
  res.json({ message: "Product updated", product });
}

export async function deleteProductHandler(req, res) {
  const id = parsePositiveInt(req.params.id);
  if (!id) {
    throw new AppError("Invalid product ID", 400);
  }

  const deleted = await deleteProduct(id);
  if (!deleted) {
    throw new AppError("Product not found", 404);
  }

  res.json({ message: "Product deleted", product: deleted });
}

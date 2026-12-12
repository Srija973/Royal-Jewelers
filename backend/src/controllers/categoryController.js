import { AppError } from "../utils/AppError.js";
import { parsePositiveInt, validateCategory } from "../utils/validator.js";
import {
  findAllCategories,
  findCategoryById,
  findCategoryByName,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../models/categoryModel.js";

export async function getCategories(req, res) {
  const categories = await findAllCategories();
  res.json({ categories });
}

export async function getCategoryById(req, res) {
  const id = parsePositiveInt(req.params.id);
  if (!id) {
    throw new AppError("Invalid category ID", 400);
  }

  const category = await findCategoryById(id);
  if (!category) {
    throw new AppError("Category not found", 404);
  }

  res.json({ category });
}

export async function createCategoryHandler(req, res) {
  const error = validateCategory(req.body);
  if (error) {
    throw new AppError(error, 400);
  }

  const name = req.body.name.trim();
  const description =
    typeof req.body.description === "string"
      ? req.body.description.trim() || null
      : null;

  const existing = await findCategoryByName(name);
  if (existing) {
    throw new AppError("Category already exists", 409);
  }

  const category = await createCategory({ name, description });
  res.status(201).json({ message: "Category created", category });
}

export async function updateCategoryHandler(req, res) {
  const id = parsePositiveInt(req.params.id);
  if (!id) {
    throw new AppError("Invalid category ID", 400);
  }

  const error = validateCategory(req.body);
  if (error) {
    throw new AppError(error, 400);
  }

  const existing = await findCategoryById(id);
  if (!existing) {
    throw new AppError("Category not found", 404);
  }

  const name = req.body.name.trim();
  const duplicate = await findCategoryByName(name);
  if (duplicate && duplicate.id !== id) {
    throw new AppError("Category name already in use", 409);
  }

  const description =
    typeof req.body.description === "string"
      ? req.body.description.trim() || null
      : null;

  const category = await updateCategory(id, { name, description });
  res.json({ message: "Category updated", category });
}

export async function deleteCategoryHandler(req, res) {
  const id = parsePositiveInt(req.params.id);
  if (!id) {
    throw new AppError("Invalid category ID", 400);
  }

  const deleted = await deleteCategory(id);
  if (!deleted) {
    throw new AppError("Category not found", 404);
  }

  res.json({ message: "Category deleted", category: deleted });
}

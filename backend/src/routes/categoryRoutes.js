import { Router } from "express";
import {
  getCategories,
  getCategoryById,
  createCategoryHandler,
  updateCategoryHandler,
  deleteCategoryHandler,
} from "../controllers/categoryController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/", getCategories);
router.get("/:id", getCategoryById);

router.post("/", protect, authorize("admin"), createCategoryHandler);
router.put("/:id", protect, authorize("admin"), updateCategoryHandler);
router.delete("/:id", protect, authorize("admin"), deleteCategoryHandler);

export default router;

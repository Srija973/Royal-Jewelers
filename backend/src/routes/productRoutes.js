import { Router } from "express";
import {
  getProducts,
  getProductById,
  createProductHandler,
  updateProductHandler,
  deleteProductHandler,
} from "../controllers/productController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/", getProducts);
router.get("/:id", getProductById);

router.post("/", protect, authorize("admin"), createProductHandler);
router.put("/:id", protect, authorize("admin"), updateProductHandler);
router.delete("/:id", protect, authorize("admin"), deleteProductHandler);

export default router;

import { Router } from "express";
import {
  placeOrder,
  getMyOrders,
  getAllOrdersHandler,
  getOrderByIdHandler,
  updateOrderStatusHandler,
} from "../controllers/orderController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = Router();

router.use(protect);

router.post("/", placeOrder);
router.get("/my", getMyOrders);
router.get("/", authorize("admin"), getAllOrdersHandler);
router.get("/:id", getOrderByIdHandler);
router.patch("/:id/status", authorize("admin"), updateOrderStatusHandler);

export default router;

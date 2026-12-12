import { AppError } from "../utils/AppError.js";
import {
  ORDER_STATUSES,
  parsePositiveInt,
  validateOrderPlace,
  validateOrderStatus,
} from "../utils/validator.js";
import {
  placeOrderTransaction,
  findOrdersByCustomerId,
  findAllOrders,
  findOrderById,
  updateOrderStatusTransaction,
} from "../models/orderModel.js";

export async function placeOrder(req, res) {
  const error = validateOrderPlace(req.body);
  if (error) {
    throw new AppError(error, 400);
  }

  const order = await placeOrderTransaction({
    customerId: req.userId,
    shippingName: req.body.shipping_name.trim(),
    shippingPhone: req.body.shipping_phone.trim(),
    shippingAddress: req.body.shipping_address.trim(),
    notes:
      typeof req.body.notes === "string" ? req.body.notes.trim() || null : null,
    explicitItems: req.body.items || null,
  });

  res.status(201).json({ message: "Order placed successfully", order });
}

export async function getMyOrders(req, res) {
  const orders = await findOrdersByCustomerId(req.userId);
  res.json({ count: orders.length, orders });
}

export async function getAllOrdersHandler(req, res) {
  const { status } = req.query;
  if (status !== undefined && status !== "") {
    if (typeof status !== "string" || !ORDER_STATUSES.includes(status)) {
      throw new AppError(
        `Invalid status filter. Must be one of: ${ORDER_STATUSES.join(", ")}`,
        400,
      );
    }
  }

  const orders = await findAllOrders({
    status: status || undefined,
  });
  res.json({ count: orders.length, orders });
}

export async function getOrderByIdHandler(req, res) {
  const id = parsePositiveInt(req.params.id);
  if (!id) {
    throw new AppError("Invalid order ID", 400);
  }

  const order = await findOrderById(id);
  if (!order) {
    throw new AppError("Order not found", 404);
  }

  // OWASP Broken Access Control check: customers may only view their own orders
  if (req.user.role !== "admin" && order.customer_id !== req.userId) {
    throw new AppError("Forbidden: you can only view your own orders", 403);
  }

  res.json({ order });
}

export async function updateOrderStatusHandler(req, res) {
  const id = parsePositiveInt(req.params.id);
  if (!id) {
    throw new AppError("Invalid order ID", 400);
  }

  const error = validateOrderStatus(req.body);
  if (error) {
    throw new AppError(error, 400);
  }

  const order = await updateOrderStatusTransaction(id, req.body.status);
  res.json({ message: "Order status updated", order });
}

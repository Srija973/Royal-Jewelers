const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const ORDER_STATUSES = [
  "pending",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
];

export function parsePositiveInt(value) {
  const num = Number(value);
  if (!Number.isInteger(num) || num <= 0) {
    return null;
  }
  return num;
}

export function validateRegister(body) {
  const { name, email, password, phone, address } = body ?? {};
  if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    typeof password !== "string"
  ) {
    return "Name, email and password are required";
  }
  if (name.trim().length < 2 || name.trim().length > 100) {
    return "Name must be between 2 and 100 characters";
  }
  if (!EMAIL_REGEX.test(email.trim())) {
    return "Email is not valid";
  }
  if (password.length < 8) {
    return "Password must be at least 8 characters";
  }
  if (password.length > 72) {
    return "Password must be at most 72 characters";
  }
  if (phone !== undefined && phone !== null && typeof phone !== "string") {
    return "Phone must be a string";
  }
  if (address !== undefined && address !== null && typeof address !== "string") {
    return "Address must be a string";
  }
  return null;
}

export function validateLogin(body) {
  const { email, password } = body ?? {};
  if (
    typeof email !== "string" ||
    typeof password !== "string" ||
    !email.trim() ||
    !password
  ) {
    return "Email and password are required";
  }
  return null;
}

export function validateProfileUpdate(body) {
  const { name, phone, address } = body ?? {};
  if (name === undefined && phone === undefined && address === undefined) {
    return "At least one field (name, phone, address) is required";
  }
  if (name !== undefined) {
    if (typeof name !== "string" || name.trim().length < 2 || name.trim().length > 100) {
      return "Name must be between 2 and 100 characters";
    }
  }
  if (phone !== undefined && phone !== null && typeof phone !== "string") {
    return "Phone must be a string";
  }
  if (address !== undefined && address !== null && typeof address !== "string") {
    return "Address must be a string";
  }
  return null;
}

export function validateCategory(body) {
  const { name, description } = body ?? {};
  if (typeof name !== "string" || name.trim().length < 2 || name.trim().length > 100) {
    return "Category name must be between 2 and 100 characters";
  }
  if (
    description !== undefined &&
    description !== null &&
    typeof description !== "string"
  ) {
    return "Category description must be a string";
  }
  return null;
}

export function validateProduct(body, { partial = false } = {}) {
  const { name, description, price, stock, category_id, image_url, sizes } = body ?? {};

  if (!partial || name !== undefined) {
    if (typeof name !== "string" || name.trim().length < 2 || name.trim().length > 150) {
      return "Product name must be between 2 and 150 characters";
    }
  }

  if (!partial || price !== undefined) {
    const parsedPrice = Number(price);
    if (price === "" || price === null || Number.isNaN(parsedPrice) || parsedPrice < 0) {
      return "Product price must be a non-negative number";
    }
  }

  if (stock !== undefined) {
    const parsedStock = Number(stock);
    if (!Number.isInteger(parsedStock) || parsedStock < 0) {
      return "Product stock must be a non-negative integer";
    }
  } else if (!partial) {
    return "Product stock is required";
  }

  if (category_id !== undefined && category_id !== null && category_id !== "") {
    if (!parsePositiveInt(category_id)) {
      return "category_id must be a positive integer";
    }
  }

  if (
    description !== undefined &&
    description !== null &&
    typeof description !== "string"
  ) {
    return "Product description must be a string";
  }

  if (
    image_url !== undefined &&
    image_url !== null &&
    typeof image_url !== "string"
  ) {
    return "image_url must be a string";
  }

  if (sizes !== undefined) {
    if (
      !Array.isArray(sizes) ||
      sizes.some((s) => typeof s !== "string" || !s.trim() || s.trim().length > 20)
    ) {
      return "sizes must be an array of non-empty strings (max 20 chars each)";
    }
  }

  return null;
}

export function validateCartAdd(body) {
  const { product_id, qty, size } = body ?? {};
  if (!parsePositiveInt(product_id)) {
    return "Valid product_id is required";
  }
  const quantity = qty === undefined ? 1 : Number(qty);
  if (!Number.isInteger(quantity) || quantity <= 0) {
    return "Quantity must be a positive integer";
  }
  if (size !== undefined && size !== null && (typeof size !== "string" || size.trim().length > 20)) {
    return "Size must be a string up to 20 characters";
  }
  return null;
}

export function validateCartQty(body) {
  const { qty } = body ?? {};
  const quantity = Number(qty);
  if (!Number.isInteger(quantity) || quantity <= 0) {
    return "Quantity must be a positive integer";
  }
  return null;
}

export function validateOrderPlace(body) {
  const { shipping_name, shipping_phone, shipping_address, notes, items } = body ?? {};

  if (
    typeof shipping_name !== "string" ||
    shipping_name.trim().length < 2 ||
    shipping_name.trim().length > 100
  ) {
    return "shipping_name must be between 2 and 100 characters";
  }
  if (
    typeof shipping_phone !== "string" ||
    shipping_phone.trim().length < 6 ||
    shipping_phone.trim().length > 30
  ) {
    return "shipping_phone must be between 6 and 30 characters";
  }
  if (
    typeof shipping_address !== "string" ||
    shipping_address.trim().length < 5
  ) {
    return "shipping_address must be at least 5 characters";
  }
  if (notes !== undefined && notes !== null && typeof notes !== "string") {
    return "notes must be a string";
  }

  if (items !== undefined) {
    if (!Array.isArray(items) || items.length === 0) {
      return "items must be a non-empty array when provided";
    }
    for (const item of items) {
      if (!item || !parsePositiveInt(item.product_id)) {
        return "Each order item must have a valid product_id";
      }
      if (!Number.isInteger(Number(item.qty)) || Number(item.qty) <= 0) {
        return "Each order item must have a positive integer qty";
      }
      if (
        item.size !== undefined &&
        item.size !== null &&
        (typeof item.size !== "string" || item.size.trim().length > 20)
      ) {
        return "Order item size must be a string up to 20 characters";
      }
    }
  }

  return null;
}

export function validateOrderStatus(body) {
  const { status } = body ?? {};
  if (typeof status !== "string" || !ORDER_STATUSES.includes(status)) {
    return `Status must be one of: ${ORDER_STATUSES.join(", ")}`;
  }
  return null;
}

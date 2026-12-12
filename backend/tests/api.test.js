import test from "node:test";
import assert from "node:assert/strict";
import {
  parsePositiveInt,
  validateRegister,
  validateLogin,
  validateProfileUpdate,
  validateCategory,
  validateProduct,
  validateCartAdd,
  validateCartQty,
  validateOrderPlace,
  validateOrderStatus,
} from "../src/utils/validator.js";
import { signToken, verifyToken } from "../src/utils/token.js";
import { AppError } from "../src/utils/AppError.js";
import { errorHandler } from "../src/middleware/errorHandler.js";
import { protect, authorize } from "../src/middleware/authMiddleware.js";
import app from "../src/app.js";

test("parsePositiveInt validates positive integers only", () => {
  assert.equal(parsePositiveInt(1), 1);
  assert.equal(parsePositiveInt("42"), 42);
  assert.equal(parsePositiveInt(0), null);
  assert.equal(parsePositiveInt(-5), null);
  assert.equal(parsePositiveInt("1.5"), null);
  assert.equal(parsePositiveInt("abc"), null);
});

test("validateRegister enforces name, email, and password constraints", () => {
  assert.equal(
    validateRegister({
      name: "Srija Ale",
      email: "srija@example.com",
      password: "Password123",
    }),
    null,
  );
  assert.match(
    validateRegister({ name: "S", email: "srija@example.com", password: "Password123" }),
    /Name/,
  );
  assert.match(
    validateRegister({ name: "Srija", email: "bad-email", password: "Password123" }),
    /Email/,
  );
  assert.match(
    validateRegister({ name: "Srija", email: "srija@example.com", password: "short" }),
    /8 characters/,
  );
});

test("validateLogin and validateProfileUpdate check required inputs", () => {
  assert.equal(validateLogin({ email: "a@b.com", password: "secret" }), null);
  assert.ok(validateLogin({ email: "", password: "secret" }));
  assert.ok(validateProfileUpdate({}));
  assert.equal(validateProfileUpdate({ phone: "9800000000" }), null);
});

test("validateCategory and validateProduct validate catalog inputs", () => {
  assert.equal(validateCategory({ name: "Rings" }), null);
  assert.ok(validateCategory({ name: "R" }));

  assert.equal(
    validateProduct({
      name: "Gold Ring",
      price: 120,
      stock: 10,
      sizes: ["6", "7", "8", "9"],
    }),
    null,
  );
  assert.match(
    validateProduct({ name: "Gold Ring", price: -1, stock: 10 }),
    /price/,
  );
  assert.match(
    validateProduct({ name: "Gold Ring", price: 120, stock: -2 }),
    /stock/,
  );
  assert.equal(validateProduct({ price: 140 }, { partial: true }), null);
});

test("validateCartAdd, validateCartQty, validateOrderPlace, and validateOrderStatus", () => {
  assert.equal(validateCartAdd({ product_id: 1, qty: 2, size: "7" }), null);
  assert.ok(validateCartAdd({ product_id: 0, qty: 1 }));
  assert.equal(validateCartQty({ qty: 3 }), null);
  assert.ok(validateCartQty({ qty: 0 }));

  assert.equal(
    validateOrderPlace({
      shipping_name: "Srija Ale Magar",
      shipping_phone: "9812345678",
      shipping_address: "Kathmandu, Nepal",
    }),
    null,
  );
  assert.ok(
    validateOrderPlace({
      shipping_name: "S",
      shipping_phone: "9812345678",
      shipping_address: "Kathmandu",
    }),
  );

  assert.equal(validateOrderStatus({ status: "shipped" }), null);
  assert.ok(validateOrderStatus({ status: "unknown" }));
});

test("JWT signToken and verifyToken round-trip userId and role", () => {
  process.env.JWT_SECRET = "test-secret-key-for-royal-jewelers";
  const token = signToken(7, "customer");
  const decoded = verifyToken(token);
  assert.equal(decoded.id, 7);
  assert.equal(decoded.role, "customer");
});

test("errorHandler maps known database and client errors safely", () => {
  const createRes = () => {
    const res = {
      statusCode: 200,
      body: null,
      status(code) {
        this.statusCode = code;
        return this;
      },
      json(payload) {
        this.body = payload;
        return this;
      },
    };
    return res;
  };

  const dupRes = createRes();
  errorHandler({ code: "23505" }, {}, dupRes, () => {});
  assert.equal(dupRes.statusCode, 409);

  const fkRes = createRes();
  errorHandler({ code: "23503" }, {}, fkRes, () => {});
  assert.equal(fkRes.statusCode, 400);

  const customRes = createRes();
  errorHandler(new AppError("Forbidden", 403), {}, customRes, () => {});
  assert.equal(customRes.statusCode, 403);
  assert.equal(customRes.body.message, "Forbidden");
});

test("protect rejects missing token and authorize rejects non-admin role", async () => {
  await assert.rejects(
    () => protect({ cookies: {}, headers: {} }, {}, () => {}),
    (err) => err instanceof AppError && err.status === 401,
  );

  const adminOnly = authorize("admin");
  assert.throws(
    () => adminOnly({ user: { id: 2, role: "customer" } }, {}, () => {}),
    (err) => err instanceof AppError && err.status === 403,
  );
  let called = false;
  adminOnly({ user: { id: 1, role: "admin" } }, {}, () => {
    called = true;
  });
  assert.equal(called, true);
});

test("HTTP endpoints respond properly for health, about, 404, and unauthenticated cart/orders", async () => {
  const server = app.listen(0);
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    const healthJson = await healthRes.json();
    assert.equal(healthJson.status, "ok");

    const aboutRes = await fetch(`${baseUrl}/api/about`);
    assert.equal(aboutRes.status, 200);
    const aboutJson = await aboutRes.json();
    assert.equal(aboutJson.project, "Royal Jewelers");

    const notFoundRes = await fetch(`${baseUrl}/api/does-not-exist`);
    assert.equal(notFoundRes.status, 404);

    const cartRes = await fetch(`${baseUrl}/api/cart`);
    assert.equal(cartRes.status, 401);

    const ordersRes = await fetch(`${baseUrl}/api/orders/my`);
    assert.equal(ordersRes.status, 401);

    const createProductRes = await fetch(`${baseUrl}/api/products`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "Gold Ring", price: 120, stock: 5 }),
    });
    assert.equal(createProductRes.status, 401);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

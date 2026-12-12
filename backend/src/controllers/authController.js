import bcrypt from "bcryptjs";
import { AppError } from "../utils/AppError.js";
import {
  validateRegister,
  validateLogin,
  validateProfileUpdate,
} from "../utils/validator.js";
import {
  signToken,
  COOKIE_NAME,
  cookieOptions,
  clearCookieOptions,
} from "../utils/token.js";
import {
  createUser,
  findByEmail,
  findById,
  updateUserProfile,
} from "../models/userModel.js";

export async function register(req, res) {
  const error = validateRegister(req.body);
  if (error) {
    throw new AppError(error, 400);
  }

  const name = req.body.name.trim();
  const email = req.body.email.trim().toLowerCase();
  const phone = typeof req.body.phone === "string" ? req.body.phone.trim() || null : null;
  const address =
    typeof req.body.address === "string" ? req.body.address.trim() || null : null;

  const existing = await findByEmail(email);
  if (existing) {
    throw new AppError("Email already registered", 409);
  }

  const passwordHash = await bcrypt.hash(req.body.password, 10);
  const user = await createUser({
    name,
    email,
    passwordHash,
    role: "customer",
    phone,
    address,
  });

  res.status(201).json({ message: "Registered successfully", user });
}

export async function login(req, res) {
  const error = validateLogin(req.body);
  if (error) {
    throw new AppError(error, 400);
  }

  const email = req.body.email.trim().toLowerCase();
  const user = await findByEmail(email);
  const passwordMatches = user
    ? await bcrypt.compare(req.body.password, user.password_hash)
    : false;

  if (!user || !passwordMatches) {
    throw new AppError("Invalid email or password", 401);
  }

  const token = signToken(user.id, user.role);
  res.cookie(COOKIE_NAME, token, cookieOptions);
  res.json({
    message: "Logged in successfully",
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone,
      address: user.address,
    },
  });
}

export async function me(req, res) {
  const user = await findById(req.userId);
  if (!user) {
    throw new AppError("User no longer exists", 401);
  }
  res.json({ user });
}

export async function updateMe(req, res) {
  const error = validateProfileUpdate(req.body);
  if (error) {
    throw new AppError(error, 400);
  }

  const updates = {};
  if (req.body.name !== undefined) {
    updates.name = req.body.name.trim();
  }
  if (req.body.phone !== undefined) {
    updates.phone = req.body.phone === null ? null : req.body.phone.trim() || null;
  }
  if (req.body.address !== undefined) {
    updates.address =
      req.body.address === null ? null : req.body.address.trim() || null;
  }

  const user = await updateUserProfile(req.userId, updates);
  res.json({ message: "Profile updated successfully", user });
}

export function logout(req, res) {
  res.clearCookie(COOKIE_NAME, clearCookieOptions);
  res.json({ message: "Logged out successfully" });
}

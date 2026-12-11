import express from "express";

import {
  login,
  createUser,
  getUsers,
  updateUser,
  updateUserStatus,
  resetUserPassword,
  deleteUser,
} from "../controllers/authController.js";

import { protect, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

// Public route
router.post("/login", login);

// All routes below require an authenticated admin
router.use("/users", protect, adminOnly);

// User management
router.post("/users", createUser);
router.get("/users", getUsers);
router.put("/users/:id", updateUser);
router.patch("/users/:id/status", updateUserStatus);
router.patch("/users/:id/reset-password", resetUserPassword);
router.delete("/users/:id", deleteUser);

export default router;

import express from "express";
import { login, createUser } from "../controllers/authController.js";
import { protect, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

// Public login
router.post("/login", login);

// Only logged-in admins can create accounts
router.post("/users", protect, adminOnly, createUser);

export default router;

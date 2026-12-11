
import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import rateLimit from "express-rate-limit";

import connectDB from "./config/db.js";

import studentRoutes from "./routes/studentRoutes.js";
import activityRoutes from "./routes/activityRoutes.js";
import examRoutes from "./routes/examRoutes.js";
import authRoutes from "./routes/authRoutes.js";

import { protect } from "./middleware/authMiddleware.js";

import {
  notFound,
  errorHandler,
} from "./middleware/errorMiddleware.js";

// Load environment variables first
dotenv.config();
console.log("MongoDB URI exists:", Boolean(process.env.MONGODB_URI));

console.log(
  "MongoDB URI prefix:",
  process.env.MONGODB_URI?.slice(0, 20)
);
const uri = process.env.MONGODB_URI || "";

try {
  const parsed = new URL(uri);

  console.log("MongoDB URI validation:", {
    protocol: parsed.protocol,
    hostname: parsed.hostname,
    database: parsed.pathname,
    hasUsername: Boolean(parsed.username),
    hasPassword: Boolean(parsed.password),
  });
} catch (error) {
  console.log("MongoDB URI format error:", error.message);
}
if (!process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET is missing from Backend/.env");
}

const app = express();
const PORT = process.env.PORT || 5000;

// Add production frontend URLs in CLIENT_URL.
// Example: CLIENT_URL=https://your-frontend.com
const allowedOrigins = new Set(
  (process.env.CLIENT_URL || "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean)
    .map((origin) => {
      try {
        return new URL(origin).origin;
      } catch {
        console.error("Invalid CLIENT_URL origin:", origin);
        return null;
      }
    })
    .filter(Boolean)
);

// Allow common local Vite development origins
const isAllowedOrigin = (origin) => {
  if (!origin) return true;

  if (
    /^http:\/\/localhost:\d+$/.test(origin) ||
    /^http:\/\/127\.0\.0\.1:\d+$/.test(origin)
  ) {
    return true;
  }

  return allowedOrigins.has(origin);
};

// Security middleware
app.use(helmet());

// CORS middleware
app.use(
  cors({
    origin: (origin, callback) => {
      if (isAllowedOrigin(origin)) {
        return callback(null, true);
      }

      console.error("Blocked by CORS:", origin);
      return callback(new Error("Not allowed by CORS"));
    },
  })
);

// Body parser
app.use(express.json({ limit: "1mb" }));

// Logger
app.use(morgan("dev"));

// Rate limiter
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 200,
    standardHeaders: "draft-8",
    legacyHeaders: false,
  })
);

// Home route
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Student LMS API is running",
  });
});

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/students", studentRoutes);
app.use("/api/activities", activityRoutes);
app.use("/api/exams", examRoutes);

// Error handling middleware — keep these after all routes
app.use(notFound);
app.use(errorHandler);

// Start server after connecting to MongoDB
const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
      console.log("Auth routes: /api/auth/register and /api/auth/login");
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();

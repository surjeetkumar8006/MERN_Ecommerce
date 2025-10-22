// backend/server.ts

import express from "express";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import path from "path";
import helmet from "helmet";
import cors from "cors";

import authRoutes from "./routes/auth.route.js";
import productRoutes from "./routes/product.route.js";
import cartRoutes from "./routes/cart.route.js";
import couponRoutes from "./routes/coupon.route.js";
import paymentRoutes from "./routes/payment.route.js";
import analyticsRoutes from "./routes/analytics.route.js";

import { connectDB } from "./lib/db.js";
import redisClient from "./lib/redis.js";

// ------------------ ENV SETUP ------------------
dotenv.config({ path: path.resolve("./backend/.env") }); // Explicit path
console.log("UPSTASH_REDIS_URL:", process.env.UPSTASH_REDIS_URL);

// ------------------ EXPRESS APP ------------------
const app = express();
const PORT = process.env.PORT || 5000;

// ------------------ SECURITY MIDDLEWARE ------------------
const allowedOrigins = ["http://localhost:5173", process.env.CLIENT_URL || ""];

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true, // allow cookies
  })
);

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "https://js.stripe.com"],
        connectSrc: ["'self'", "https://api.stripe.com"],
        frameSrc: ["'self'", "https://js.stripe.com"],
        imgSrc: ["'self'", "data:", "https://res.cloudinary.com"],
      },
    },
  })
);

app.use(express.json({ limit: "10mb" }));
app.use(cookieParser());

// ------------------ ROUTES ------------------
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/coupons", couponRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/analytics", analyticsRoutes);

// ------------------ PRODUCTION FRONTEND ------------------
if (process.env.NODE_ENV !== "development") {
  const __dirname = path.resolve();
  app.use(express.static(path.join(__dirname, "frontend/dist")));

  app.get("/{*any}", (req, res) => {
    res.sendFile(path.resolve(__dirname, "frontend", "dist", "index.html"));
  });
}

// ------------------ START SERVER ------------------
const startServer = async () => {
  try {
    // MongoDB connect
    await connectDB();
    console.log("MongoDB connected successfully!");

    // Redis connect
    redisClient.on("connect", () => console.log("Redis connected successfully!"));
    redisClient.on("error", (err) => console.error("Redis error:", err));

    // Start Express server
    app.listen(PORT, () => console.log(`Server running on port ${PORT}...`));
  } catch (err) {
    console.error("Server startup error:", err);
    process.exit(1);
  }
};

startServer();

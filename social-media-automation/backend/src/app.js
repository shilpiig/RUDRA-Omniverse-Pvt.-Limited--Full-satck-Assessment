
import express from "express";
import cors from "cors";
import prisma from "./config/prisma.js";
import authRoutes from "./routes/auth.routes.js";
import contentRoutes from "./routes/content.routes.js";
import approvalRoutes from "./routes/approval.routes.js";
import publishingRoutes from "./routes/publishing.routes.js";
import dashboardRoutes from "./routes/dashboard.routes.js";

const app = express();

app.use(cors());
app.use(express.json());

// Basic health check
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Social Media Automation API is running!",
  });
});

// Database health check
app.get("/api/db-health", async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;

    res.status(200).json({
      success: true,
      message: "PostgreSQL database connected successfully!",
    });
  } catch (error) {
    console.error("Database error:", error);

    res.status(500).json({
      success: false,
      message: "Database connection failed",
    });
  }
});
app.use("/api/auth", authRoutes);
app.use("/api/content", contentRoutes);
app.use("/api/approvals", approvalRoutes);
app.use("/api/publishing", publishingRoutes);
app.use("/api/dashboard", dashboardRoutes);

export default app;

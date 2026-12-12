import express from "express";

import {
  getDashboardStats,
  getPublishingHistory,
} from "../controllers/dashboard.controller.js";

import { authenticateUser } from "../middleware/auth.middleware.js";

const router = express.Router();

router.get("/stats", authenticateUser, getDashboardStats);

router.get("/history", authenticateUser, getPublishingHistory);

export default router;
import express from "express";
import {
  getApprovalHistory,
  reviewContent,
} from "../controllers/approval.controller.js";
import { authenticateUser } from "../middleware/auth.middleware.js";

const router = express.Router();

// Review, approve, reject, or edit a post
router.patch("/:postId/review", authenticateUser, reviewContent);
router.get("/:postId/history", authenticateUser, getApprovalHistory);

export default router;
import express from "express";
import {
  generateContent,
  regenerateContent,
} from "../controllers/content.controller.js";
import { authenticateUser } from "../middleware/auth.middleware.js";

const router = express.Router();

// Generate AI content (login required)
router.post("/generate", authenticateUser, generateContent);
router.post("/:postId/regenerate", authenticateUser, regenerateContent);

export default router;
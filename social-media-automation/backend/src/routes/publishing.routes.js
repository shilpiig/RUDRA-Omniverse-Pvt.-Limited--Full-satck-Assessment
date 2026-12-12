import express from "express";
import { schedulePublishing } from "../controllers/publishing.controller.js";
import { authenticateUser } from "../middleware/auth.middleware.js";

const router = express.Router();

router.post("/:postId/publish", authenticateUser, schedulePublishing);

export default router;
import { Router } from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";
import { chatRateLimit } from "../middleware/chatRateLimit.js";
import { getChatMessages, sendChatMessage } from "../controllers/chatController.js";

const router = Router();
router.get("/:id/chat", getChatMessages);
router.post("/:id/chat", authMiddleware, roleMiddleware("FAN"), chatRateLimit, sendChatMessage);
export default router;

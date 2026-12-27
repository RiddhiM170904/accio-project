import { Router } from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import { askController } from "../controllers/askController.js";
const router = Router();
router.post("/:id/ask", authMiddleware, askController);
export default router;

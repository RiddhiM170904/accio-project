import { Router } from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";
import { createPrediction, fetchLeaderboard } from "../controllers/predictionController.js";

const router = Router();
router.post("/:id/predictions", authMiddleware, roleMiddleware("FAN"), createPrediction);
router.get("/:id/leaderboard", fetchLeaderboard);
export default router;

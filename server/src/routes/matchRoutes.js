import { Router } from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";
import { balls, match, matches, simulate } from "../controllers/matchController.js";
import { getCommentary } from "../controllers/commentaryController.js";

const router = Router();
router.get("/", matches);
router.get("/:id", match);
router.get("/:id/balls", balls);
router.get("/:id/commentary", getCommentary);
router.post("/:id/simulate", authMiddleware, roleMiddleware("ADMIN"), simulate);
export default router;

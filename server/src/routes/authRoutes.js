import { Router } from "express";
import { login, me, signup } from "../controllers/authController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import { loginSchema, signupSchema, validate } from "../validators/auth.js";

const router = Router();
router.post("/signup", validate(signupSchema), signup);
router.post("/login", validate(loginSchema), login);
router.get("/me", authMiddleware, me);
export default router;

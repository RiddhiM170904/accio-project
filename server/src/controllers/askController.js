import { z } from "zod";
import { askMatch } from "../services/askService.js";
const askSchema = z.object({ question: z.string().trim().min(2).max(500), innings: z.number().int().min(1).optional() });
export async function askController(req, res, next) { try { const parsed = askSchema.safeParse(req.body); if (!parsed.success) return res.status(400).json({ message: "Invalid question", issues: parsed.error.issues }); return res.json(await askMatch(req.params.id, parsed.data.question, parsed.data.innings || 1)); } catch (error) { return next(error); } }

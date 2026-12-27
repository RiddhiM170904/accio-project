import { z } from "zod";
import prisma from "../config/database.js";
import { submitPrediction } from "../services/predictionService.js";
import { getLeaderboard } from "../services/leaderboardService.js";

const predictionSchema = z.object({ innings: z.number().int().min(1), over: z.number().int().min(0), bucket: z.enum(["RUNS_0_5", "RUNS_6_10", "RUNS_11_PLUS"]) });

export async function createPrediction(req, res, next) {
  try {
    const parsed = predictionSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: "Invalid prediction", issues: parsed.error.issues });
    const prediction = await submitPrediction({ userId: req.user.id, matchId: req.params.id, ...parsed.data });
    return res.status(201).json({ message: "Prediction submitted successfully", prediction });
  } catch (error) { return next(error); }
}

export async function fetchLeaderboard(req, res, next) {
  try {
    const match = await prisma.match.findUnique({ where: { id: req.params.id }, select: { id: true } });
    if (!match) return res.status(404).json({ message: "Match not found" });
    return res.json({ leaderboard: await getLeaderboard(match.id) });
  } catch (error) { return next(error); }
}

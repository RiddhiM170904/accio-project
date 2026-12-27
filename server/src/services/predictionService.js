import prisma from "../config/database.js";

function createError(message, statusCode) { return Object.assign(new Error(message), { statusCode }); }

export async function submitPrediction({ userId, matchId, innings, over, bucket }) {
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      return await prisma.$transaction(async (tx) => {
      const match = await tx.match.findUnique({ where: { id: matchId } });
      if (!match) throw createError("Match not found", 404);
      if (match.status !== "LIVE") throw createError("Match is not live", 400);
      if (innings !== match.currentInnings) throw createError("Invalid innings", 400);
      const legalBalls = await tx.ball.count({ where: { matchId, innings, legalDelivery: true } });
      const currentOver = Math.floor(legalBalls / 6);
      if (over !== currentOver) throw createError("Predictions are only allowed for the upcoming over", 400);
      const startedBall = await tx.ball.findFirst({ where: { matchId, innings, over } });
      const overRecord = await tx.over.upsert({ where: { matchId_innings_number: { matchId, innings, number: over } }, update: {}, create: { matchId, innings, number: over } });
      if (startedBall || overRecord.status !== "UPCOMING") throw createError("Predictions are locked for this over", 409);
      return await tx.prediction.create({ data: { userId, matchId, innings, over, bucket, status: "PENDING" } });
      }, { isolationLevel: "Serializable" });
    } catch (error) {
      if (error.code === "P2002") throw createError("You have already predicted for this over", 409);
      if (error.code === "P2034" && attempt < 2) continue;
      throw error;
    }
  }
}

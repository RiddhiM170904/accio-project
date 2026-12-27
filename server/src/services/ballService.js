import prisma from "../config/database.js";
import { nextDeliveryPosition } from "../utils/scoreCalculator.js";
import { calculatePredictionPoints, getPredictionBucket } from "../utils/predictionUtils.js";
import { getLeaderboard } from "./leaderboardService.js";
import { publish, publishMatchEvent } from "../websocket/matchBroadcaster.js";

const players = { batsman: ["Player A", "Player B"], bowler: "Player X" };

const matchQueues = new Map();

async function withMatchLock(matchId, task) {
  const previous = matchQueues.get(matchId) || Promise.resolve();
  const current = previous.catch(() => {}).then(task);
  matchQueues.set(matchId, current);
  try { return await current; } finally { if (matchQueues.get(matchId) === current) matchQueues.delete(matchId); }
}

export async function createBall(matchId, delivery) {
  const result = await withMatchLock(matchId, () => prisma.$transaction(async (tx) => {
    const match = await tx.match.findUnique({ where: { id: matchId } });
    if (!match) throw Object.assign(new Error("Match not found"), { statusCode: 404 });
    const existing = await tx.ball.findMany({ where: { matchId }, select: { legalDelivery: true }, orderBy: { seq: "asc" } });
    const lastSeq = await tx.ball.findFirst({ where: { matchId }, orderBy: { seq: "desc" }, select: { seq: true } });
    const position = nextDeliveryPosition(existing);
    const overNumber = position.over;
    const savedBall = await tx.ball.create({
      data: {
        matchId,
        seq: (lastSeq?.seq || 0) + 1,
        innings: match.currentInnings,
        over: delivery.over ?? overNumber,
        ball: delivery.ball ?? position.ball,
        runs: delivery.runs || 0,
        extras: delivery.extras || 0,
        wicket: Boolean(delivery.wicket),
        wicketType: delivery.wicketType || null,
        legalDelivery: delivery.legalDelivery !== false,
        batsman: delivery.batsman || players.batsman[position.ball % 2],
        bowler: delivery.bowler || players.bowler
      }
    });
    await tx.commentary.create({ data: { matchId, ballId: savedBall.id, status: "PENDING" } });
    const overRecord = await tx.over.upsert({
      where: { matchId_innings_number: { matchId, innings: match.currentInnings, number: overNumber } },
      create: { matchId, innings: match.currentInnings, number: overNumber, status: "IN_PROGRESS", totalRuns: (delivery.runs || 0) + (delivery.extras || 0), legalBalls: delivery.legalDelivery === false ? 0 : 1, startedAt: new Date() },
      update: { status: "IN_PROGRESS", totalRuns: { increment: (delivery.runs || 0) + (delivery.extras || 0) }, legalBalls: { increment: delivery.legalDelivery === false ? 0 : 1 } }
    });
    if (!overRecord.startedAt) await tx.over.update({ where: { id: overRecord.id }, data: { startedAt: new Date() } });
    await tx.prediction.updateMany({ where: { matchId, innings: match.currentInnings, over: overNumber, status: "PENDING" }, data: { status: "LOCKED" } });
    let overCompleted = false;
    if (overRecord.legalBalls === 6) {
      const claimed = await tx.over.updateMany({ where: { id: overRecord.id, status: "IN_PROGRESS", scoredAt: null }, data: { status: "COMPLETED", completedAt: new Date(), scoredAt: new Date() } });
      if (claimed.count === 1) {
        const actualBucket = getPredictionBucket(overRecord.totalRuns);
        const predictions = await tx.prediction.findMany({ where: { matchId, innings: match.currentInnings, over: overNumber, status: "LOCKED" } });
        for (const prediction of predictions) await tx.prediction.update({ where: { id: prediction.id }, data: { points: calculatePredictionPoints(prediction.bucket, actualBucket), status: "SCORED", scoredAt: new Date() } });
        overCompleted = true;
      }
    }
    return { ball: savedBall, overCompleted, overNumber };
  }, { isolationLevel: "Serializable" }));
  const event = toBallEvent(result.ball);
  publish(matchId, event);
  if (result.overCompleted) publishMatchEvent(matchId, { type: "leaderboard_update", leaderboard: await getLeaderboard(matchId) });
  return result;
}

export function toBallEvent(ball) {
  return { type: "ball", seq: ball.seq, innings: ball.innings, over: ball.over, ball: ball.ball, runs: ball.runs, extras: ball.extras, wicket: ball.wicket, wicketType: ball.wicketType, legalDelivery: ball.legalDelivery, batsman: ball.batsman, bowler: ball.bowler, createdAt: ball.createdAt };
}

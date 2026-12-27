import prisma from "../config/database.js";
import { generateBallCommentary } from "./aiService.js";
import { publishMatchEvent } from "../websocket/matchBroadcaster.js";

function fallbackCommentary(ball) { if (ball.wicket) return `Wicket! A wicket falls on delivery ${ball.over + 1}.${ball.ball}.`; if (ball.extras > 0) return "An extra run is added to the total."; if (ball.runs === 0) return "A dot ball. No runs scored from the delivery."; return `${ball.runs} run${ball.runs === 1 ? "" : "s"} scored from the delivery.`; }
async function processOneJob() {
  const job = await prisma.commentary.findFirst({ where: { status: "PENDING" }, orderBy: { createdAt: "asc" } }); if (!job) return false;
  const claimed = await prisma.commentary.updateMany({ where: { id: job.id, status: "PENDING" }, data: { status: "PROCESSING", attempts: { increment: 1 } } }); if (claimed.count !== 1) return true;
  const record = await prisma.commentary.findUnique({ where: { id: job.id }, include: { ball: true } });
  try {
    const balls = await prisma.ball.findMany({ where: { matchId: job.matchId, innings: record.ball.innings, seq: { lte: record.ball.seq } }, select: { runs: true, extras: true, wicket: true, legalDelivery: true } });
    const totalRuns = balls.reduce((sum, ball) => sum + ball.runs + ball.extras, 0); const totalWickets = balls.filter((ball) => ball.wicket).length; const legalBalls = balls.filter((ball) => ball.legalDelivery).length;
    const result = await generateBallCommentary({ ball: { match_id: job.matchId, innings: record.ball.innings, over: record.ball.over, ball: record.ball.ball, runs: record.ball.runs, extras: record.ball.extras, wicket: record.ball.wicket, wicket_type: record.ball.wicketType, legal_delivery: record.ball.legalDelivery }, total_runs: totalRuns, total_wickets: totalWickets, overs: `${Math.floor(legalBalls / 6)}.${legalBalls % 6}`, run_rate: legalBalls ? totalRuns / (legalBalls / 6) : 0 });
    const text = String(result.commentary || "").trim(); if (!text) throw new Error("Empty commentary");
    await prisma.commentary.update({ where: { id: job.id }, data: { text, status: "COMPLETED", error: null } }); publishMatchEvent(job.matchId, { type: "commentary_ready", ballId: record.ball.id, commentary: text, fallback: false });
  } catch (error) {
    const latest = await prisma.commentary.findUnique({ where: { id: job.id } });
    if (latest.attempts < 3) await prisma.commentary.update({ where: { id: job.id }, data: { status: "PENDING", error: "Temporary AI generation failure" } });
    else { const text = fallbackCommentary(record.ball); await prisma.commentary.update({ where: { id: job.id }, data: { text, status: "FAILED", error: "AI unavailable; fallback used" } }); publishMatchEvent(job.matchId, { type: "commentary_ready", ballId: record.ball.id, commentary: text, fallback: true }); }
  }
  return true;
}
let workerRunning = false;
export async function startCommentaryWorker() { if (workerRunning) return; workerRunning = true; while (workerRunning) { try { if (!(await processOneJob())) await new Promise((resolve) => setTimeout(resolve, 1000)); } catch { await new Promise((resolve) => setTimeout(resolve, 2000)); } } }
export function stopCommentaryWorker() { workerRunning = false; }

import prisma from "../config/database.js";
import { calculateScore } from "../utils/scoreCalculator.js";
import { getLeaderboard } from "./leaderboardService.js";

async function getBalls(matchId, innings) { return prisma.ball.findMany({ where: { matchId, innings }, orderBy: { seq: "asc" } }); }
export async function getTotalRuns(matchId, innings) { const balls = await getBalls(matchId, innings); return balls.reduce((sum, ball) => sum + ball.runs + ball.extras, 0); }
export async function getTotalWickets(matchId, innings) { return prisma.ball.count({ where: { matchId, innings, wicket: true } }); }
export async function getCurrentOvers(matchId, innings) { const balls = await prisma.ball.findMany({ where: { matchId, innings, legalDelivery: true }, select: { id: true } }); return { legalBalls: balls.length, overs: `${Math.floor(balls.length / 6)}.${balls.length % 6}` }; }
export async function getRunRate(matchId, innings) { const [runs, overData] = await Promise.all([getTotalRuns(matchId, innings), getCurrentOvers(matchId, innings)]); return overData.legalBalls ? Number((runs / (overData.legalBalls / 6)).toFixed(2)) : 0; }
export async function getBoundaries(matchId, innings) { const balls = await getBalls(matchId, innings); return { fours: balls.filter((ball) => ball.runs === 4).length, sixes: balls.filter((ball) => ball.runs === 6).length }; }
export async function getTopScorer(matchId, innings) { const balls = await getBalls(matchId, innings); const totals = new Map(); for (const ball of balls) if (ball.batsman) totals.set(ball.batsman, (totals.get(ball.batsman) || 0) + ball.runs); const top = [...totals.entries()].sort((a, b) => b[1] - a[1])[0]; return top ? { name: top[0], runs: top[1] } : null; }
export async function getRecentBalls(matchId, innings) { const balls = await getBalls(matchId, innings); return balls.slice(-5).map((ball) => ({ seq: ball.seq, over: ball.over, ball: ball.ball, runs: ball.runs, extras: ball.extras, wicket: ball.wicket })); }
export async function getOverSummary(matchId, innings, number) { const balls = await prisma.ball.findMany({ where: { matchId, innings, over: number }, orderBy: { seq: "asc" } }); const score = calculateScore(balls); return { over: number, runs: score.totalRuns, legalBalls: score.legalBalls, deliveries: balls.length }; }
export { getLeaderboard };

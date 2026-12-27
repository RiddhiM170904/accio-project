import prisma from "../config/database.js";
import { calculateScore } from "../utils/scoreCalculator.js";

export async function ensureDemoMatch(db = prisma) {
  return db.match.upsert({
    where: { id: "demo" },
    update: { status: "LIVE" },
    create: { id: "demo", name: "India vs Australia", status: "LIVE", currentInnings: 1 }
  });
}

export async function listMatches() {
  return prisma.match.findMany({ orderBy: { updatedAt: "desc" } });
}

export async function getMatch(id) {
  const match = await prisma.match.findUnique({ where: { id } });
  if (!match) return null;
  const balls = await prisma.ball.findMany({ where: { matchId: id }, orderBy: { seq: "asc" } });
  return { ...match, score: calculateScore(balls), latestSeq: balls.at(-1)?.seq || 0 };
}

export async function getBallsSince(id, since = 0) {
  return prisma.ball.findMany({ where: { matchId: id, seq: { gt: since } }, orderBy: { seq: "asc" } });
}

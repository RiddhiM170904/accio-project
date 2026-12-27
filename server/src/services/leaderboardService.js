import prisma from "../config/database.js";

export async function getLeaderboard(matchId) {
  const scores = await prisma.prediction.groupBy({
    by: ["userId"], where: { matchId, status: "SCORED" },
    _sum: { points: true }, _count: { _all: true },
    orderBy: { _sum: { points: "desc" } }, take: 100
  });
  if (!scores.length) return [];
  const users = await prisma.user.findMany({ where: { id: { in: scores.map((score) => score.userId) } }, select: { id: true, name: true } });
  const userMap = new Map(users.map((user) => [user.id, user]));
  return scores.map((score, index) => ({ rank: index + 1, userId: score.userId, name: userMap.get(score.userId)?.name || "Unknown", points: score._sum.points || 0, predictionsScored: score._count._all }));
}

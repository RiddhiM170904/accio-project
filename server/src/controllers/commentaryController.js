import prisma from "../config/database.js";

export async function getCommentary(req, res, next) {
  try {
    const match = await prisma.match.findUnique({ where: { id: req.params.id }, select: { id: true } });
    if (!match) return res.status(404).json({ message: "Match not found" });
    const commentaries = await prisma.commentary.findMany({ where: { matchId: req.params.id }, orderBy: { createdAt: "desc" }, take: 50, include: { ball: { select: { id: true, seq: true, innings: true, over: true, ball: true } } } });
    return res.json({ commentaries: commentaries.reverse() });
  } catch (error) { return next(error); }
}

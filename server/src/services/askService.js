import prisma from "../config/database.js";
import { classifyQuestion } from "./questionClassifier.js";
import { getBoundaries, getCurrentOvers, getLeaderboard, getOverSummary, getRecentBalls, getRunRate, getTopScorer, getTotalRuns, getTotalWickets } from "./matchQueryService.js";
import { generateAnswer } from "./answerGenerator.js";

export async function askMatch(matchId, question, innings = 1) {
  const match = await prisma.match.findUnique({ where: { id: matchId }, select: { id: true, currentInnings: true } });
  if (!match) throw Object.assign(new Error("Match not found"), { statusCode: 404 });
  if (!Number.isInteger(innings) || innings !== match.currentInnings) throw Object.assign(new Error("Invalid innings"), { statusCode: 400 });
  const intent = classifyQuestion(question); if (intent === "UNKNOWN") return { answer: "I cannot answer that question using the available match data.", intent };
  let context;
  if (intent === "TOTAL_RUNS") context = { totalRuns: await getTotalRuns(matchId, innings) };
  else if (intent === "TOTAL_WICKETS") context = { wickets: await getTotalWickets(matchId, innings) };
  else if (intent === "CURRENT_OVERS") context = await getCurrentOvers(matchId, innings);
  else if (intent === "RUN_RATE") context = { runRate: await getRunRate(matchId, innings) };
  else if (intent === "BOUNDARIES") context = await getBoundaries(matchId, innings);
  else if (intent === "TOP_SCORER") context = { topScorer: await getTopScorer(matchId, innings) };
  else if (intent === "RECENT_BALLS") context = { balls: await getRecentBalls(matchId, innings) };
  else if (intent === "LEADERBOARD") context = { leaderboard: await getLeaderboard(matchId) };
  else { const requested = Number(question.match(/over\s*(\d+)/i)?.[1]); const over = Number.isInteger(requested) ? Math.max(0, requested - 1) : Math.max(0, (await getCurrentOvers(matchId, innings)).overs.split(".")[0]); context = await getOverSummary(matchId, innings, over); }
  return { answer: await generateAnswer({ question, intent, context }), intent, context };
}

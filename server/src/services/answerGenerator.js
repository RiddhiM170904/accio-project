import { env } from "../config/env.js";

function localAnswer(intent, context) {
  if (intent === "TOTAL_RUNS") return `The team has scored ${context.totalRuns} runs.`;
  if (intent === "TOTAL_WICKETS") return `${context.wickets} wicket${context.wickets === 1 ? " has" : "s have"} fallen.`;
  if (intent === "CURRENT_OVERS") return `${context.overs} overs have been completed (${context.legalBalls} legal balls).`;
  if (intent === "RUN_RATE") return `The current run rate is ${context.runRate}.`;
  if (intent === "BOUNDARIES") return `There have been ${context.fours} four${context.fours === 1 ? "" : "s"} and ${context.sixes} sixes.`;
  if (intent === "TOP_SCORER") return context.topScorer ? `${context.topScorer.name} is the top scorer with ${context.topScorer.runs} runs.` : "I do not have enough batter data to identify a top scorer yet.";
  if (intent === "LEADERBOARD") return context.leaderboard?.[0] ? `${context.leaderboard[0].name} leads with ${context.leaderboard[0].points} points.` : "The leaderboard has no scored predictions yet.";
  if (intent === "RECENT_BALLS") return context.balls?.length ? `The last ${context.balls.length} deliveries are available in the live commentary feed.` : "There are no recent deliveries yet.";
  if (intent === "OVER_SUMMARY") return `Over ${context.over + 1} has ${context.runs} runs from ${context.deliveries} deliveries.`;
  return "I cannot answer that question using the available match data.";
}

export async function generateAnswer({ question, intent, context }) {
  try {
    const response = await fetch(`${env.AI_SERVICE_URL}/answer`, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${env.AI_SERVICE_TOKEN}` }, body: JSON.stringify({ question, intent, context }) });
    if (response.ok) { const data = await response.json(); if (data.answer) return String(data.answer); }
  } catch { /* Use the grounded deterministic answer for local development. */ }
  return localAnswer(intent, context);
}

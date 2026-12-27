import demoData from "../mock/demoData.json";

export const isDemoMode = import.meta.env.VITE_DEMO_MODE !== "false";
export const DEMO_EMAIL = "admin@gmail.com";
export const DEMO_PASSWORD = "admin1234";
export const demoUser = { id: "demo-admin", name: "Demo Admin", email: DEMO_EMAIL, role: "ADMIN" };
export const demoMatch = demoData.match;
export const demoBalls = demoData.balls;
export const demoLeaderboard = demoData.leaderboard;
export const demoCommentaries = demoData.commentaries;
export const demoChat = demoData.chat;

export function demoAnswer(question) {
  const normalized = question.toLowerCase();
  const runs = demoBalls.reduce((sum, ball) => sum + ball.runs + ball.extras, 0);
  const wickets = demoBalls.filter((ball) => ball.wicket).length;
  const legal = demoBalls.filter((ball) => ball.legalDelivery !== false).length;
  if (normalized.includes("run rate")) return `The current run rate is ${(runs / (legal / 6)).toFixed(2)}.`;
  if (normalized.includes("wicket")) return `${wickets} wickets have fallen.`;
  if (normalized.includes("over")) return `${Math.floor(legal / 6)}.${legal % 6} overs have been completed.`;
  if (normalized.includes("run") || normalized.includes("score")) return `The team has scored ${runs} runs.`;
  if (normalized.includes("leader")) return `${demoLeaderboard[0].name} leads with ${demoLeaderboard[0].points} points.`;
  return "I can answer questions about the demo score, wickets, overs, run rate and leaderboard.";
}

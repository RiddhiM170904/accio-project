const patterns = [
  ["TOTAL_RUNS", ["total runs", "how many runs", "score", "runs on the board"]],
  ["TOTAL_WICKETS", ["wickets", "how many wickets"]],
  ["CURRENT_OVERS", ["overs completed", "current overs", "how many overs"]],
  ["RUN_RATE", ["run rate", "scoring rate"]],
  ["TOP_SCORER", ["top scorer", "most runs", "highest scorer"]],
  ["BOUNDARIES", ["fours", "sixes", "boundaries"]],
  ["RECENT_BALLS", ["last five balls", "recent balls", "recent deliveries"]],
  ["LEADERBOARD", ["leaderboard", "top fan", "leading"]],
  ["OVER_SUMMARY", ["runs in over", "over summary", "this over"]]
];
export function classifyQuestion(question) { const normalized = question.toLowerCase().trim(); return patterns.find(([, keywords]) => keywords.some((keyword) => normalized.includes(keyword)))?.[0] || "UNKNOWN"; }

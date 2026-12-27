import api from "./api";

export const submitPrediction = (matchId, payload) => api.post(`/matches/${matchId}/predictions`, payload);
export const fetchLeaderboard = (matchId) => api.get(`/matches/${matchId}/leaderboard`);

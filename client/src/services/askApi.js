import api from "./api";
export async function askMatch(matchId, question) { return (await api.post(`/matches/${matchId}/ask`, { question })).data; }

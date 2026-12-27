import api from "./api";
export async function getChatMessages(matchId) { return (await api.get(`/matches/${matchId}/chat`)).data.messages; }
export async function sendChatMessage(matchId, text) { return (await api.post(`/matches/${matchId}/chat`, { text })).data.chat; }
export async function getCommentary(matchId) { return (await api.get(`/matches/${matchId}/commentary`)).data.commentaries; }

import prisma from "../config/database.js";
import { moderateChat } from "./aiService.js";
import { publishMatchEvent } from "../websocket/matchBroadcaster.js";

export async function createChatMessage({ userId, matchId, text }) {
  const match = await prisma.match.findUnique({ where: { id: matchId }, select: { id: true } });
  if (!match) throw Object.assign(new Error("Match not found"), { statusCode: 404 });
  let moderation;
  try { moderation = await moderateChat(text); } catch { throw Object.assign(new Error("Chat moderation is temporarily unavailable"), { statusCode: 503 }); }
  if (!moderation.allowed) throw Object.assign(new Error("Your message violates chat guidelines"), { statusCode: 422 });
  const savedMessage = await prisma.chat.create({ data: { userId, matchId, text }, include: { user: { select: { id: true, name: true } } } });
  publishMatchEvent(matchId, { type: "chat_message", message: savedMessage });
  return savedMessage;
}

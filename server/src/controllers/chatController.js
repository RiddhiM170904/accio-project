import { z } from "zod";
import prisma from "../config/database.js";
import { createChatMessage } from "../services/chatService.js";

const chatSchema = z.object({ text: z.string().trim().min(1).max(500) });
export async function sendChatMessage(req, res, next) { try { const parsed = chatSchema.safeParse(req.body); if (!parsed.success) return res.status(400).json({ message: "Invalid chat message", issues: parsed.error.issues }); const message = await createChatMessage({ userId: req.user.id, matchId: req.params.id, text: parsed.data.text }); return res.status(201).json({ message: "Message sent successfully", chat: message }); } catch (error) { return next(error); } }
export async function getChatMessages(req, res, next) { try { const match = await prisma.match.findUnique({ where: { id: req.params.id }, select: { id: true } }); if (!match) return res.status(404).json({ message: "Match not found" }); const messages = await prisma.chat.findMany({ where: { matchId: req.params.id }, orderBy: { createdAt: "desc" }, take: 50, include: { user: { select: { id: true, name: true } } } }); return res.json({ messages: messages.reverse() }); } catch (error) { return next(error); } }

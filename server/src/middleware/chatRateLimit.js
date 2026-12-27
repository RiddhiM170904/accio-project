const userMessages = new Map();
const WINDOW_MS = 10_000;
const MAX_MESSAGES = 5;

export function chatRateLimit(req, res, next) {
  const userId = req.user.id; const now = Date.now();
  const recent = (userMessages.get(userId) || []).filter((timestamp) => now - timestamp < WINDOW_MS);
  if (recent.length >= MAX_MESSAGES) return res.status(429).json({ message: "You can send only 5 messages every 10 seconds" });
  recent.push(now); userMessages.set(userId, recent); return next();
}

const clients = new Map();

export function subscribe(matchId, socket) {
  if (!clients.has(matchId)) clients.set(matchId, new Set());
  clients.get(matchId).add(socket);
  socket.once("close", () => clients.get(matchId)?.delete(socket));
}

export function publish(matchId, event) {
  const subscribers = clients.get(matchId) || [];
  const payload = JSON.stringify(event);
  for (const socket of subscribers) if (socket.readyState === 1) socket.send(payload);
}

export function publishMatchEvent(matchId, event) {
  publish(matchId, event);
}

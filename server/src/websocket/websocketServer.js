import { WebSocketServer } from "ws";
import { getBallsSince } from "../services/matchService.js";
import { toBallEvent } from "../services/ballService.js";
import { subscribe } from "./matchBroadcaster.js";

export function attachWebSocket(server) {
  const wss = new WebSocketServer({ noServer: true });
  server.on("upgrade", (request, socket, head) => {
    const url = new URL(request.url, "http://localhost");
    if (url.pathname !== "/ws") return socket.destroy();
    wss.handleUpgrade(request, socket, head, (client) => wss.emit("connection", client, request));
  });
  wss.on("connection", async (socket, request) => {
    const url = new URL(request.url, "http://localhost");
    const matchId = url.searchParams.get("matchId");
    const since = Math.max(0, Number(url.searchParams.get("since") || 0));
    if (!matchId || !Number.isInteger(since)) return socket.close(1008, "matchId and since are required");
    try {
      const replay = await getBallsSince(matchId, since);
      for (const ball of replay) socket.send(JSON.stringify(toBallEvent(ball)));
      subscribe(matchId, socket);
    } catch { socket.close(1011, "Unable to load match replay"); }
  });
  return wss;
}

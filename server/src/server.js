import http from "node:http";
import app from "./app.js";
import { env } from "./config/env.js";
import { createSimulator } from "./simulator/matchSimulator.js";
import { attachWebSocket } from "./websocket/websocketServer.js";
import { publish } from "./websocket/matchBroadcaster.js";
import { startCommentaryWorker, stopCommentaryWorker } from "./services/commentaryWorker.js";

const server = http.createServer(app);
attachWebSocket(server);
const simulator = createSimulator({ publish: (event) => publish("demo", event) });
server.listen(env.PORT, () => {
  console.log(`Krikbuzz API listening on port ${env.PORT}`);
  simulator.start();
  startCommentaryWorker();
});

process.on("SIGTERM", () => { simulator.stop(); stopCommentaryWorker(); server.close(() => process.exit(0)); });

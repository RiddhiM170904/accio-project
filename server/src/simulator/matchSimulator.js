import { env } from "../config/env.js";
import { createBall, toBallEvent } from "../services/ballService.js";
import { ensureDemoMatch } from "../services/matchService.js";
import { generateDelivery } from "./ballGenerator.js";

export function createSimulator({ publish, intervalMs = env.SIMULATOR_INTERVAL_MS } = {}) {
  let timer;
  let running = false;
  const tick = async () => {
    try {
      await ensureDemoMatch();
      const ball = await createBall("demo", generateDelivery());
      publish?.(toBallEvent(ball));
    } catch (error) {
      console.error(`Simulator tick skipped: ${error.message}`);
    }
  };
  return {
    start() { if (running) return; running = true; tick(); timer = setInterval(tick, intervalMs); },
    stop() { if (timer) clearInterval(timer); running = false; },
    tick
  };
}

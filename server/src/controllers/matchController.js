import { createBall, toBallEvent } from "../services/ballService.js";
import { getBallsSince, getMatch, listMatches } from "../services/matchService.js";
import { generateDelivery } from "../simulator/ballGenerator.js";

export async function matches(req, res) { res.json({ matches: await listMatches() }); }
export async function match(req, res) { const result = await getMatch(req.params.id); if (!result) return res.status(404).json({ message: "Match not found" }); return res.json(result); }
export async function balls(req, res) { const since = Number(req.query.since || 0); if (!Number.isInteger(since) || since < 0) return res.status(400).json({ message: "since must be a non-negative integer" }); return res.json({ balls: await getBallsSince(req.params.id, since) }); }
export async function simulate(req, res) { const result = await createBall(req.params.id, generateDelivery()); return res.status(201).json(toBallEvent(result.ball)); }

import { useEffect, useRef, useState } from "react";

export function normalizeBall(ball = {}) {
  return {
    id: String(ball.id ?? ""),
    seq: Number(ball.seq ?? 0),
    innings: Number(ball.innings ?? 1),
    over: Number(ball.over ?? 0),
    ball: Number(ball.ball ?? 0),
    runs: Number(ball.runs ?? 0),
    extras: Number(ball.extras ?? 0),
    wicket: Boolean(ball.wicket),
    wicketType: ball.wicketType == null ? "" : String(ball.wicketType),
    legalDelivery: ball.legalDelivery !== false,
    batsman: ball.batsman == null ? "" : String(ball.batsman),
    bowler: ball.bowler == null ? "" : String(ball.bowler),
    createdAt: ball.createdAt == null ? "" : String(ball.createdAt)
  };
}

export function useMatchStream(matchId, initialBalls = [], onEvent) {
  const [balls, setBalls] = useState(() => initialBalls.map(normalizeBall));
  const latest = useRef(0);
  useEffect(() => { const normalized = initialBalls.map(normalizeBall); setBalls(normalized); latest.current = normalized.at(-1)?.seq || 0; }, [initialBalls]);
  useEffect(() => {
    if (!matchId) return undefined;
    const base = import.meta.env.VITE_WS_URL || `ws://${window.location.hostname}:5000/ws`;
    const socket = new WebSocket(`${base}?matchId=${encodeURIComponent(matchId)}&since=${latest.current}`);
    socket.onmessage = (message) => { const event = JSON.parse(message.data); onEvent?.(event); if (event.type !== "ball" || Number(event.seq) <= latest.current) return; const ball = normalizeBall(event); latest.current = ball.seq; setBalls((current) => [...current, ball].sort((a, b) => a.seq - b.seq)); };
    return () => socket.close();
  }, [matchId]);
  return balls;
}

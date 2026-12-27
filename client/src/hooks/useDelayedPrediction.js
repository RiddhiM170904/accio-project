import { useCallback, useEffect, useState } from "react";

export function useDelayedPrediction({ runs = 0, legalBalls = 0, enabled = true }) {
  const [state, setState] = useState({ loading: false, result: null, delay: 0 });
  const requestPrediction = useCallback(async () => {
    const delay = 10 + Math.floor(Math.random() * 6);
    setState({ loading: true, result: null, delay });
    await new Promise((resolve) => setTimeout(resolve, delay * 1000));
    const projected = Math.max(0, Math.round((runs / Math.max(1, legalBalls)) * 6 + (Math.random() * 8 - 4)));
    const bucket = projected <= 5 ? "0–5 runs" : projected <= 10 ? "6–10 runs" : "11+ runs";
    setState({ loading: false, result: `The next over is trending toward ${bucket}.`, delay });
  }, [runs, legalBalls]);
  useEffect(() => { if (!enabled) return undefined; let active = true; const delay = 10 + Math.floor(Math.random() * 6); setState({ loading: true, result: null, delay }); const timer = setTimeout(() => { if (!active) return; const projected = Math.max(0, Math.round((runs / Math.max(1, legalBalls)) * 6 + (Math.random() * 8 - 4))); const bucket = projected <= 5 ? "0–5 runs" : projected <= 10 ? "6–10 runs" : "11+ runs"; setState({ loading: false, result: `The next over is trending toward ${bucket}.`, delay }); }, delay * 1000); return () => { active = false; clearTimeout(timer); }; }, [enabled]);
  return { ...state, requestPrediction };
}

import { useState } from "react";
import { submitPrediction } from "../services/predictionApi";
import { isDemoMode } from "../services/demoMode";

const buckets = [["RUNS_0_5", "0–5 runs"], ["RUNS_6_10", "6–10 runs"], ["RUNS_11_PLUS", "11+ runs"]];
export default function PredictionCard({ matchId, innings, over, open, onSubmitted }) {
  const [selected, setSelected] = useState(""); const [message, setMessage] = useState(""); const [loading, setLoading] = useState(false);
  const submit = async () => { if (!selected) return; setLoading(true); setMessage(""); try { if (!isDemoMode) await submitPrediction(matchId, { innings, over, bucket: selected }); setMessage("Prediction locked in"); onSubmitted?.(); } catch (error) { setMessage(error.response?.data?.message || "Prediction could not be submitted"); } finally { setLoading(false); } };
  return <section className="prediction-card"><div className="section-heading"><h2>Predict over {over + 1}</h2><span>{open ? "OPEN" : "LOCKED"}</span></div><p>How many runs will be scored in the next over?</p><div className="bucket-grid">{buckets.map(([value, label]) => <button key={value} className={selected === value ? "bucket selected" : "bucket"} disabled={!open || loading} onClick={() => setSelected(value)}>{label}</button>)}</div><button className="submit-prediction" disabled={!open || !selected || loading} onClick={submit}>{loading ? "Saving…" : "Submit prediction"}</button>{message && <small className="prediction-message">{message}</small>}</section>;
}

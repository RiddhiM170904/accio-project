import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Signup() {
  const { signup } = useAuth(); const navigate = useNavigate(); const [form, setForm] = useState({ name: "", email: "", password: "" }); const [error, setError] = useState(""); const [loading, setLoading] = useState(false);
  const submit = async (event) => { event.preventDefault(); setLoading(true); setError(""); try { await signup(form.name, form.email, form.password); navigate("/dashboard"); } catch (err) { setError(err.response?.data?.message || "Signup failed"); } finally { setLoading(false); } };
  return <main className="auth-shell"><form onSubmit={submit} className="card"><div className="brand">🏏 Krikbuzz Live</div><h1>Create your account</h1>{[["name", "text"], ["email", "email"], ["password", "password"]].map(([field, type]) => <label key={field}>{field[0].toUpperCase() + field.slice(1)}<input required minLength={field === "password" ? 8 : undefined} type={type} value={form[field]} onChange={(e) => setForm({ ...form, [field]: e.target.value })} /></label>)}{error && <p className="error" role="alert">{error}</p>}<button disabled={loading}>{loading ? "Creating…" : "Sign up"}</button><p>Already registered? <Link to="/login">Log in</Link></p></form></main>;
}

import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { isDemoMode } from "../services/demoMode";

export default function Login() {
  const { login } = useAuth(); const navigate = useNavigate(); const [form, setForm] = useState({ email: "", password: "" }); const [error, setError] = useState(""); const [loading, setLoading] = useState(false);
  const submit = async (event) => { event.preventDefault(); setLoading(true); setError(""); try { await login(form.email, form.password); navigate("/dashboard"); } catch (err) { setError(err.response?.data?.message || "Login failed"); } finally { setLoading(false); } };
  return <AuthForm title="Welcome back" submit={submit} loading={loading} error={error} fields={["email", "password"]} form={form} setForm={setForm}><>{isDemoMode && <p className="demo-hint">Demo login: admin@gmail.com / admin1234</p>}<p>New here? <Link to="/signup">Create an account</Link></p></></AuthForm>;
}

function AuthForm({ title, submit, loading, error, fields, form, setForm, children }) { return <main className="auth-shell"><form onSubmit={submit} className="card"><div className="brand">🏏 Krikbuzz Live</div><h1>{title}</h1>{fields.map((field) => <label key={field}>{field[0].toUpperCase() + field.slice(1)}<input required type={field === "password" ? "password" : "email"} value={form[field]} onChange={(e) => setForm({ ...form, [field]: e.target.value })} /></label>)}{error && <p className="error" role="alert">{error}</p>}<button disabled={loading}>{loading ? "Please wait…" : "Continue"}</button>{children}</form></main>; }

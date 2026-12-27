import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Dashboard() { const { user, logout } = useAuth(); return <main className="dashboard"><nav><div className="brand">🏏 Krikbuzz Live</div><button className="secondary" onClick={logout}>Log out</button></nav><section><p className="eyebrow">LIVE MATCH CENTRE</p><h1>Welcome, {user.name}</h1><p>Follow every delivery, prediction and moment from the demo match.</p><Link className="button-link" to="/match/demo">Open demo match →</Link></section></main>; }

import { createContext, useContext, useState } from "react";
import api from "../services/api";
import { DEMO_EMAIL, DEMO_PASSWORD, demoUser, isDemoMode } from "../services/demoMode";

const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem("user") || "null"));
  const save = ({ token, user: nextUser }) => { localStorage.setItem("token", token); localStorage.setItem("user", JSON.stringify(nextUser)); setUser(nextUser); return nextUser; };
  const login = async (email, password) => { if (isDemoMode) { if (email.toLowerCase() !== DEMO_EMAIL || password !== DEMO_PASSWORD) throw Object.assign(new Error("Invalid demo credentials"), { response: { data: { message: "Use admin@gmail.com / admin1234" } } }); return save({ token: "demo-token", user: demoUser }); } return save((await api.post("/auth/login", { email, password })).data); };
  const signup = async (name, email, password) => { if (isDemoMode) return save({ token: "demo-token", user: { ...demoUser, name, email } }); return save((await api.post("/auth/signup", { name, email, password })).data); };
  const logout = () => { localStorage.removeItem("token"); localStorage.removeItem("user"); setUser(null); };
  return <AuthContext.Provider value={{ user, login, signup, logout }}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);

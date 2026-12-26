import { createContext, useState, useEffect } from "react";
import { setToken } from "../services/api";
import { login, me, rename } from "../services/authService";
export const AuthContext = createContext(null);
export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [expired, setExpired] = useState(false);
  const [deadline, setDeadline] = useState(0);
  function logout(timeout = false) {
    setToken(null);
    setDeadline(0);
    setUser(null);
    setExpired(timeout);
  }
  useEffect(() => {
    if (!deadline) return;
    const end = () => logout(true);
    window.addEventListener("session-ended", end);
    const timer = setTimeout(end, Math.max(0, deadline - Date.now()));
    return () => {
      clearTimeout(timer);
      window.removeEventListener("session-ended", end);
    };
  }, [deadline]);
  async function signIn(credentials) {
    const { access_token } = await login(credentials);
    setToken(access_token);
    try {
      const profile = await me();
      const payload = access_token
        .split(".")[1]
        .replace(/-/g, "+")
        .replace(/_/g, "/");
      setDeadline(JSON.parse(atob(payload)).exp * 1000);
      setExpired(false);
      setUser(profile);
    } catch (error) {
      logout();
      throw error;
    }
  }
  async function update(name) {
    const profile = await rename(name);
    setUser((current) => (current?.id === profile.id ? profile : current));
  }
  return (
    <AuthContext.Provider value={{ user, signIn, logout, expired, update }}>
      {children}
    </AuthContext.Provider>
  );
}

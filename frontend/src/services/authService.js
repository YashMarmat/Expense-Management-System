import { api } from "./api";
export const register = (data) => api("auth/register", "POST", data, true);
export const login = (data) => api("auth/login", "POST", data, true);
export const me = () => api("auth/me");
export const rename = (name) => api("auth/me", "PATCH", { name });

import axios, { AxiosError } from "axios";
import { useAuthStore } from "@/store/auth.store";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  // an explicit Authorization header (the setup token) wins
  if (!config.headers.Authorization) {
    const token = useAuthStore.getState().token;
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

const PUBLIC_PREFIXES = [
  "/auth/signup",
  "/auth/login",
  "/auth/email",
  "/auth/password",
  "/admin/auth/login",
];

api.interceptors.response.use(
  (res) => res,
  (error: AxiosError) => {
    const url = error.config?.url ?? "";
    const isPublic = PUBLIC_PREFIXES.some((p) => url.startsWith(p));
    if (error.response?.status === 401 && !isPublic) {
      const { role, logout } = useAuthStore.getState();
      logout();
      window.location.href = role === "admin" ? "/admin/login" : "/login";
    }
    return Promise.reject(error);
  },
);

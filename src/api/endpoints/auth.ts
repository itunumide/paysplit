import { api } from "@/api/client";
import type { AuthUser } from "@/store/auth.store";

export interface AuthResponse {
  accessToken?: string;
  token?: string;
  user?: AuthUser;
  onboarding?: unknown;
}

// Swagger doesn't document response bodies: confirm the real field names.
export const pickToken = (r: AuthResponse): string => {
  const t = r.accessToken ?? r.token;
  if (!t) throw new Error("No token in response");
  return t;
};

export const signup = (body: {
  firstName: string;
  lastName: string;
  email: string;
}) => api.post("/auth/signup", body).then((r) => r.data);

export const verifyEmail = (body: { email: string; code: string }) =>
  api
    .post<{ setupToken: string }>("/auth/email/verify", body)
    .then((r) => r.data);

export const resendEmailCode = (email: string) =>
  api
    .post<{
      resendAvailableInSeconds?: number;
    }>("/auth/email/resend", { email })
    .then((r) => r.data);

export const setPassword = (
  body: { password: string; confirmPassword: string },
  setupToken: string,
) =>
  api
    .post<AuthResponse>("/auth/password/set", body, {
      headers: { Authorization: `Bearer ${setupToken}` },
    })
    .then((r) => r.data);

export const login = (body: {
  email: string;
  password: string;
  rememberMe?: boolean;
}) => api.post<AuthResponse>("/auth/login", body).then((r) => r.data);

export const adminLogin = (body: {
  email: string;
  password: string;
  rememberMe?: boolean;
}) => api.post<AuthResponse>("/admin/auth/login", body).then((r) => r.data);

export const getMe = () => api.get("/auth/me").then((r) => r.data);
export const logoutRequest = () => api.post("/auth/logout").then((r) => r.data);

export const forgotPassword = (email: string) =>
  api.post("/auth/password/forgot", { email }).then((r) => r.data);
export const verifyResetCode = (body: { email: string; code: string }) =>
  api.post("/auth/password/verify-code", body).then((r) => r.data);
export const resetPassword = (body: { email: string; newPassword: string }) =>
  api.post("/auth/password/reset", body).then((r) => r.data);

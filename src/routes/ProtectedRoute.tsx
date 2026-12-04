import { Navigate, Outlet } from "react-router-dom";
import { useAuthStore } from "@/store/auth.store";

export function ProtectedRoute() {
  const { token, role } = useAuthStore();
  if (!token || role !== "user") return <Navigate to="/login" replace />;
  return <Outlet />;
}

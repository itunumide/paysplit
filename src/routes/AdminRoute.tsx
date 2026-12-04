import { Navigate, Outlet } from "react-router-dom";
import { useAuthStore } from "@/store/auth.store";

export function AdminRoute() {
  const { token, role } = useAuthStore();
  if (!token || role !== "admin") return <Navigate to="/admin/login" replace />;
  return <Outlet />;
}

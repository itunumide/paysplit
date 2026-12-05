import { createBrowserRouter } from "react-router-dom"
import { AdminRoute } from "./AdminRoute"
import { ProtectedRoute } from "./ProtectedRoute"
import LandingPage from "@/pages/app/LandingPage"
import DashboardPage from "@/pages/app/DashboardPage"
import TransactionsPage from "@/pages/app/transactions/TransactionsPage"
import SplitRulesPage from "@/pages/app/SplitRulesPage"
import SetupPage from "@/pages/app/SetupPage"
import ProfileSettingsPage from "@/pages/app/ProfileSettingsPage"
import AuthPage from "@/pages/auth/AuthPage"
import KycPage from "@/pages/KycPage"
import ErrorPage from "@/pages/ErrorPage"
import NotFoundPage from "@/pages/NotFoundPage"

export const router = createBrowserRouter([
  { path: "/", element: <LandingPage />, errorElement: <ErrorPage /> },
  { path: "/login", element: <AuthPage initialView="login" /> },
  { path: "/register", element: <AuthPage initialView="register" /> },
  { path: "/verify-email", element: <div className="p-6">Verify Email</div> },
  { path: "/forgot-password", element: <div className="p-6">Forgot Password</div> },
  {
    path: "/app",
    element: <ProtectedRoute />,
    children: [
      { path: "", element: <DashboardPage /> },
      { path: "wallets", element: <div className="p-6">Wallets</div> },
      { path: "beneficiaries", element: <div className="p-6">Beneficiaries</div> },
      { path: "splits", element: <SplitRulesPage /> },
      { path: "transactions", element: <TransactionsPage /> },
      { path: "settings", element: <div className="p-6">Settings</div> },
      { path: "kyc", element: <KycPage /> },
      { path: "setup", element: <SetupPage /> },
      { path: "profile", element: <ProfileSettingsPage /> },
    ],
  },
  { path: "/admin/login", element: <div className="p-6">Admin Login</div> },
  {
    path: "/admin",
    element: <AdminRoute />,
    children: [
      { path: "", element: <div className="p-6">Admin Dashboard</div> },
      { path: "users", element: <div className="p-6">Users</div> },
      { path: "pay-ins", element: <div className="p-6">Pay-ins</div> },
      { path: "settings", element: <div className="p-6">Admin Settings</div> },
    ],
  },
  { path: "*", element: <NotFoundPage /> },
])

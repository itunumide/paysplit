import { createBrowserRouter } from "react-router-dom"
import { ProtectedRoute } from "./ProtectedRoute"
import { AppLayout } from "@/features/shell/AppLayout"
import LandingPage from "@/pages/app/LandingPage"
import DashboardPage from "@/pages/app/DashboardPage"
import TransactionsPage from "@/pages/app/transactions/TransactionsPage"
import SplitRulesPage from "@/pages/app/SplitRulesPage"
import SetupPage from "@/pages/app/SetupPage"
import ProfileSettingsPage from "@/pages/app/ProfileSettingsPage"
import AuthPage from "@/pages/auth/AuthPage"
import AdminLoginPage from "@/pages/admin/AdminLoginPage"
import AdminSettingsPage from "@/features/admin-settings/pages/AdminSettingsPage"
import ManageUsersPage from "@/features/admin/ManageUsersPage"
import UserDetailPage from "@/features/admin/UserDetailPage"
import { AdminShell } from "@/components/layout/AdminShell"
import { RequireAdmin } from "./RequireAdmin"
import KycPage from "@/pages/KycPage"
import ErrorPage from "@/pages/ErrorPage"
import NotFoundPage from "@/pages/NotFoundPage"
import DestinationsPage from "@/pages/app/destinations/DestinationsPage"
import WalletDetailPage from "@/pages/app/destinations/WalletDetailPage"
import BeneficiaryDetailPage from "@/pages/app/destinations/BeneficiaryDetailPage"
import NotificationsPage from "@/pages/app/NotificationsPage"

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
      {
        element: <AppLayout />,
        children: [
          { path: "", element: <DashboardPage /> },
          { path: "destinations", element: <DestinationsPage /> },
      { path: "destinations/wallets/:id", element: <WalletDetailPage /> },
      { path: "destinations/beneficiaries/:id", element: <BeneficiaryDetailPage /> },
      { path: "splits", element: <SplitRulesPage /> },
      { path: "transactions", element: <TransactionsPage /> },
      { path: "settings", element: <div className="p-6">Settings</div> },
      { path: "kyc", element: <KycPage /> },
      { path: "setup", element: <SetupPage /> },
      { path: "profile", element: <ProfileSettingsPage /> },
      { path: "notifications", element: <NotificationsPage /> },
        ],
      },
    ],
  },
  { path: "/admin/login", element: <AdminLoginPage /> },
  {
    path: "/admin",
    element: <RequireAdmin />,
    children: [
      {
        element: <AdminShell />,
        errorElement: <ErrorPage compact />,
        children: [
          { index: true, element: <div className="p-8">Overview (next)</div> },
          { path: "users", element: <ManageUsersPage /> },
          { path: "users/:id", element: <UserDetailPage /> },
          { path: "settings", element: <AdminSettingsPage /> },
          { path: "*", element: <NotFoundPage compact /> },
        ],
      },
    ],
  },
  { path: "*", element: <NotFoundPage /> },
])

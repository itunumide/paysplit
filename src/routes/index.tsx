import { createBrowserRouter } from "react-router-dom"
import { AdminRoute } from "./AdminRoute"
import { ProtectedRoute } from "./ProtectedRoute"
import { LandingPage } from "@/pages/app/LandingPage"

const Page = ({ title }: { title: string }) => <div className="p-6">{title}</div>

export const router = createBrowserRouter([
  { path: "/", element: <LandingPage /> },
  { path: "/login", element: <Page title="Login" /> },
  { path: "/register", element: <Page title="Register" /> },
  { path: "/verify-email", element: <Page title="Verify Email" /> },
  { path: "/forgot-password", element: <Page title="Forgot Password" /> },
  {
    path: "/app",
    element: <ProtectedRoute />,
    children: [
      { path: "", element: <Page title="Dashboard" /> },
      { path: "wallets", element: <Page title="Wallets" /> },
      { path: "beneficiaries", element: <Page title="Beneficiaries" /> },
      { path: "splits", element: <Page title="Splits" /> },
      { path: "transactions", element: <Page title="Transactions" /> },
      { path: "settings", element: <Page title="Settings" /> },
    ],
  },
  { path: "/admin/login", element: <Page title="Admin Login" /> },
  {
    path: "/admin",
    element: <AdminRoute />,
    children: [
      { path: "", element: <Page title="Admin Dashboard" /> },
      { path: "users", element: <Page title="Users" /> },
      { path: "pay-ins", element: <Page title="Pay-ins" /> },
      { path: "settings", element: <Page title="Admin Settings" /> },
    ],
  },
])

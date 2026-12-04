import { useNavigate } from "react-router-dom";
import { AuthModals } from "@/components/AuthModals";

export default function AuthPage({ initialView }: { initialView: "login" | "register" }) {
  const navigate = useNavigate();
  return <AuthModals initialView={initialView} onClose={() => navigate("/")} />;
}

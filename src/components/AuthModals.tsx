import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Check, Star } from "lucide-react";
import { Modal, MODAL_TITLE_ID, ModalButton } from "@/components/shared/Modal";
import { LoginForm } from "@/features/auth/LoginForm";
import {
  PasswordForm,
  RegisterForm,
  VerifyForm,
} from "@/features/auth/RegisterFlow";

type View = "login" | "register" | "verify" | "password" | "welcome";

interface Props {
  initialView: "login" | "register";
  onClose: () => void;
}

export function AuthModals({ initialView, onClose }: Props) {
  const navigate = useNavigate();
  const [view, setView] = useState<View>(initialView);
  const [email, setEmail] = useState("");
  const [firstName, setFirstName] = useState("");
  const [setupToken, setSetupToken] = useState("");

  return (
    <Modal
      open
      onClose={view === "welcome" ? () => navigate("/app") : onClose}
      size={view === "welcome" ? "lg" : "sm"}
      hideClose={view === "welcome"}
      transparent={view !== "welcome"}
    >
      {view === "login" && (
        <LoginForm
          onSwitchToRegister={() => setView("register")}
          onSetupIncomplete={(e) => {
            setEmail(e);
            setView("verify");
          }}
          onSuccess={() => navigate("/app")}
        />
      )}

      {view === "register" && (
        <RegisterForm
          onSwitchToLogin={() => setView("login")}
          onSuccess={(v) => {
            setEmail(v.email);
            setFirstName(v.firstName);
            setView("verify");
          }}
        />
      )}

      {view === "verify" && (
        <VerifyForm
          email={email}
          onVerified={(token) => {
            setSetupToken(token);
            setView("password");
          }}
        />
      )}

      {view === "password" && (
        <PasswordForm
          setupToken={setupToken}
          onDone={(res) => {
            if (res.user?.firstName) setFirstName(res.user.firstName);
            setView("welcome");
          }}
        />
      )}

      {view === "welcome" && (
        <Welcome
          name={firstName}
          onDashboard={() => navigate("/app")}
          onKyc={() => navigate("/app/kyc")}
        />
      )}
    </Modal>
  );
}

function StepCard({
  step,
  title,
  text,
}: {
  step: number;
  title: string;
  text: string;
}) {
  return (
    <div className="rounded-2xl border border-border p-5">
      <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1 text-xs text-muted-foreground">
        <Star size={12} aria-hidden="true" /> Step {step}
      </span>
      <p className="mt-3 text-base font-semibold text-foreground">{title}</p>
      <p className="mt-1 text-[13px] text-muted-foreground">{text}</p>
    </div>
  );
}

function Welcome({
  name,
  onDashboard,
  onKyc,
}: {
  name: string;
  onDashboard: () => void;
  onKyc: () => void;
}) {
  const rays = "radial-gradient(closest-side, #000 15%, transparent 78%)";
  return (
    <div>
      {/* Hero: the rays are centred on the check and clipped to this block, so they never run under the heading */}
      <div className="relative flex h-72 justify-center overflow-hidden pt-21">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-38.5 size-120 -translate-x-1/2 -translate-y-1/2"
          style={{
            background:
              "repeating-conic-gradient(from 8deg, #e9edf2 0deg 14deg, transparent 14deg 28deg)",
            maskImage: rays,
            WebkitMaskImage: rays,
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-white to-transparent"
        />

        {/* Check badge. To use your exported image instead, replace this div with:
            <img src={welcomeLogo} alt="" className="relative size-[140px] object-contain" />
            (export it from Figma cropped tightly, with no transparent padding) */}
        <div className="relative grid size-35 place-items-center rounded-full bg-linear-to-b from-[#0b1220] to-[#2ea6f7] shadow-lg">
          <Check
            size={60}
            strokeWidth={5}
            className="text-white"
            aria-hidden="true"
          />
        </div>
      </div>

      <div className="relative px-6 text-center">
        <h2
          id={MODAL_TITLE_ID}
          className="text-[22px] font-semibold tracking-tight text-foreground"
        >
          Welcome to PaySplit{name ? `, ${name}` : ""}
        </h2>
        <p className="mx-auto mt-1 max-w-md text-[13px] text-muted-foreground">
          Your account and security credentials are confirmed. Let&rsquo;s
          personalise your profile and set up your salary partitions in under 3
          minutes.
        </p>
      </div>

      <div className="mt-5 grid gap-4 px-6 sm:grid-cols-2">
        <StepCard
          step={1}
          title="Profile & Identity Verification"
          text="Biometric liveness"
        />
        <StepCard
          step={2}
          title="Setup Checklist"
          text="Income, vaults & rules"
        />
      </div>

      <div className="mt-6 grid gap-4 border-t border-border px-6 py-5 sm:grid-cols-2">
        <ModalButton variant="outline" type="button" onClick={onDashboard}>
          Go to Dashboard
        </ModalButton>
        <ModalButton type="button" onClick={onKyc}>
          Continue to KYC
        </ModalButton>
      </div>
    </div>
  );
}

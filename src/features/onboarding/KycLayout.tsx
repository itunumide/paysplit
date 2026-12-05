import type { FormEventHandler, ReactNode } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

const STEPS = ["Profile Basics", "Identity Verification", "Biometrics Liveness"];

function IdIllustration() {
  return (
    <svg width="96" height="110" viewBox="0 0 96 110" fill="none" aria-hidden="true">
      <rect x="6" y="8" width="70" height="92" rx="8" fill="#e5e9ef" />
      <rect x="14" y="2" width="72" height="94" rx="8" fill="#f3f5f8" stroke="#dfe3ea" />
      <circle cx="50" cy="34" r="9" fill="#6b7280" />
      <path d="M33 58c0-9 8-14 17-14s17 5 17 14v4H33v-4Z" fill="#6b7280" />
      <rect x="32" y="68" width="36" height="4" rx="2" fill="#9ca3af" />
      <rect x="36" y="77" width="28" height="4" rx="2" fill="#9ca3af" />
      <rect x="32" y="86" width="36" height="4" rx="2" fill="#9ca3af" />
    </svg>
  );
}

export function KycSidebar({ current }: { current: number }) {
  return (
    <aside className="flex flex-col items-center rounded-2xl bg-gradient-to-b from-[#dff1ff] via-[#eef8ff] to-white px-6 pb-10 pt-10">
      <IdIllustration />
      <ol className="mt-10 flex flex-col items-center gap-4" aria-label="KYC progress">
        {STEPS.map((label, i) => {
          const active = i === current;
          const done = i < current;
          return (
            <li key={label} aria-current={active ? "step" : undefined} className="flex items-center gap-2.5">
              <span
                className={cn(
                  "grid size-[18px] place-items-center rounded-full border",
                  active && "border-brand bg-brand text-white",
                  done && "border-slate-900 bg-slate-900 text-white",
                  !active && !done && "border-slate-400 text-slate-400"
                )}
              >
                <Check size={11} strokeWidth={3.5} aria-hidden="true" />
              </span>
              <span className={cn("text-[15px]", active ? "text-brand" : "text-slate-500")}>
                {label}
                <span className="sr-only">{active ? " (current step)" : done ? " (completed)" : ""}</span>
              </span>
            </li>
          );
        })}
      </ol>
      <p className="mt-12 max-w-[250px] text-center text-[13px] text-slate-700">
        We&rsquo;ll use this number for verification and messages about your account.
      </p>
    </aside>
  );
}

interface StepLayoutProps {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
  onSubmit?: FormEventHandler<HTMLFormElement>;
}

export function StepLayout({ title, subtitle, children, footer, onSubmit }: StepLayoutProps) {
  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="mx-auto flex min-h-[540px] w-full max-w-[700px] flex-col px-5 py-10 sm:px-0 lg:py-14"
    >
      <h2 className="text-[26px] font-medium tracking-tight text-slate-900">{title}</h2>
      <p className="mt-1 text-[15px] text-slate-500">{subtitle}</p>
      <div className="mt-8 flex-1 space-y-5">{children}</div>
      <div className="mt-8">{footer}</div>
    </form>
  );
}

export function ErrorBanner({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
      {message}
    </p>
  );
}

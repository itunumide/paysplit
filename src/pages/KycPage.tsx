import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { getCountries, getKycStatus, parseKycStatus } from "@/api/endpoints/kyc";
import { ModalButton } from "@/components/shared/Modal";
import { cn } from "@/lib/utils";
import { IdentityApprovedModal } from "@/features/onboarding/IdentityApprovedModal";
import { IdentityStep } from "@/features/onboarding/IdentityStep";
import { KycSidebar } from "@/features/onboarding/KycLayout";
import { LivenessStep } from "@/features/onboarding/LivenessStep";
import { ProfileStep } from "@/features/onboarding/ProfileStep";

export default function KycPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const countries = useQuery({ queryKey: ["kyc", "countries"], queryFn: getCountries, staleTime: Infinity });
  const status = useQuery({ queryKey: ["kyc", "status"], queryFn: getKycStatus });

  const [step, setStep] = useState<number | null>(null);
  const [countryCode, setCountryCode] = useState<string | null>(null);
  const [idLabel, setIdLabel] = useState("identity");
  const [approvedOpen, setApprovedOpen] = useState(false);

  const parsed = useMemo(() => parseKycStatus(status.data), [status.data]);
  const current = step ?? parsed.step;
  const goToSetup = () => navigate("/app/setup");

  function renderStep() {
    if (status.isPending || countries.isPending) {
      return <p className="p-10 text-sm text-slate-500" role="status">Loading your verification progress…</p>;
    }
    if (parsed.approved && !approvedOpen) {
      return (
        <div className="mx-auto max-w-[700px] space-y-4 px-5 py-14 sm:px-0">
          <h2 className="text-[26px] font-medium tracking-tight">Identity verified</h2>
          <p className="text-[15px] text-slate-500">Your identity and liveness checks are complete.</p>
          <ModalButton type="button" onClick={goToSetup}>
            Continue to Setup Checklist
          </ModalButton>
        </div>
      );
    }
    if (current === 0) {
      return (
        <ProfileStep
          countries={countries.data ?? []}
          onDone={(c) => {
            setCountryCode(c.code);
            setStep(1);
          }}
        />
      );
    }
    if (current === 1) {
      return (
        <IdentityStep
          defaultRegion={countryCode && countryCode !== "NG" ? "international" : "nigeria"}
          onDone={(label) => {
            setIdLabel(label);
            setStep(2);
          }}
        />
      );
    }
    return (
      <LivenessStep
        onApproved={() => {
          setApprovedOpen(true);
          void queryClient.invalidateQueries({ queryKey: ["kyc", "status"] });
        }}
      />
    );
  }

  return (
    <main className="mx-auto max-w-[1440px] px-4 pb-12 pt-8 sm:px-8 lg:px-11">
      <h1 className="font-arimo text-[28px] text-slate-900">Complete KYC</h1>
      <nav aria-label="Breadcrumb" className="mt-1 text-xs text-slate-500">
        <Link to="/app" className="text-brand hover:underline">
          Dashboard
        </Link>
        <span aria-hidden="true"> / </span>
        <span>Onboarding</span>
      </nav>

      <div className="mt-5 rounded-[28px] border border-slate-200 bg-white p-3 lg:p-4">
        <div className="grid gap-4 lg:grid-cols-[36%_1fr]">
          <KycSidebar current={current} />
          <div className="rounded-3xl border border-slate-200 bg-slate-50 p-2">
            <div className="flex items-center justify-between px-4 py-3 text-sm">
              <button
                type="button"
                onClick={() => setStep(Math.max(0, current - 1))}
                disabled={current === 0}
                className={cn(
                  "flex items-center gap-1 focus-visible:outline-2 focus-visible:outline-brand",
                  current === 0 ? "cursor-not-allowed text-slate-400" : "text-slate-700 hover:text-slate-900"
                )}
              >
                <ChevronLeft size={16} aria-hidden="true" /> Previous
              </button>
              <button
                type="button"
                onClick={() => (current < 2 ? setStep(current + 1) : navigate("/app"))}
                className="flex items-center gap-1 text-brand hover:underline focus-visible:outline-2 focus-visible:outline-brand"
              >
                Skip step <ChevronRight size={16} aria-hidden="true" />
              </button>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white">{renderStep()}</div>
          </div>
        </div>
      </div>

      {approvedOpen && <IdentityApprovedModal idLabel={idLabel} onContinue={goToSetup} />}
    </main>
  );
}

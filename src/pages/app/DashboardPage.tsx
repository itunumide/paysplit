import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FileText, Plus, Upload } from "lucide-react";
import { exportStatement } from "@/api/endpoints/dashboard";
import { useNotifications, useProfile, useSummary } from "@/api/hooks/dashboard";
import { CashFlowChart } from "@/features/dashboard/CashFlowChart";
import { RecentActivity } from "@/features/dashboard/RecentActivity";
import { SalaryPartition } from "@/features/dashboard/SalaryPartition";
import { WalletsCard } from "@/features/dashboard/WalletsCard";
import { StatsRow } from "@/features/dashboard/StatsRow";
import { formatLongDate, greeting } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/auth.store";
import { useOnboarding } from "@/features/onboarding/hooks";
import { SetupWizard } from "@/features/setup/components/SetupWizard";

/* ---------- hero ---------- */

function HeroBanner({ firstName, needsOnboarding }: { firstName: string; needsOnboarding: boolean }) {
  const navigate = useNavigate();
  const notifications = useNotifications();
  const [idx, setIdx] = useState(0);
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);
  const { weekday, rest } = formatLongDate();

  const fallback = needsOnboarding
    ? "Welcome to Paysplit. Your next step is to complete onboarding."
    : "You're all set. Your next split runs when your salary arrives.";
  const messages = notifications.data?.length ? notifications.data.map((n) => n.message) : [fallback];
  const message = messages[Math.min(idx, messages.length - 1)];

  async function handleExport() {
    setExporting(true);
    setExportError(null);
    try {
      const blob = await exportStatement();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "paysplit-statement.csv";
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      setExportError("Couldn't export your statement. Please try again.");
    } finally {
      setExporting(false);
    }
  }

  return (
    <section
      aria-label="Welcome"
      className="bg-[#030812]"
      style={{
        backgroundImage:
          "radial-gradient(60% 90% at 25% 110%, rgba(24,92,150,0.55) 0%, transparent 70%), linear-gradient(180deg, #02060c 0%, #08182a 100%)",
      }}
    >
      <div className="relative mx-auto flex min-h-[340px] max-w-[1440px] flex-col justify-end gap-6 px-4 py-8 sm:px-8 lg:flex-row lg:items-end lg:justify-between lg:px-11">
        <div className="w-full max-w-[328px] rounded-2xl border border-white/10 bg-white/5 p-5 text-white backdrop-blur-sm lg:absolute lg:left-[40%] lg:top-[98px]">
          <div className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 text-white/80">Notification</span>
            <Link to="/app/notifications" className="text-brand hover:underline">
              View ›
            </Link>
          </div>
          <p className="mt-6 min-h-[72px] text-[17px] leading-snug" aria-live="polite">
            {message}
          </p>
          {messages.length > 1 && (
            <div className="mt-3 flex gap-1.5">
              {messages.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={`Notification ${i + 1}`}
                  aria-current={i === idx}
                  onClick={() => setIdx(i)}
                  className={cn("h-1 rounded-full transition-all", i === idx ? "w-6 bg-brand" : "w-3 bg-white/30")}
                />
              ))}
            </div>
          )}
        </div>

        <div className="text-white">
          <h1 className="text-3xl font-medium tracking-tight sm:text-4xl">
            {greeting()}
            {firstName ? `, ${firstName}` : ""}!
          </h1>
          <p className="mt-2 text-sm text-white/80">
            <strong className="font-semibold text-white">{weekday}</strong>, {rest}
          </p>
        </div>

        <div className="flex flex-col items-start gap-2 sm:items-end">
          <div className="flex gap-3">
            <button
              type="button"
              onClick={handleExport}
              disabled={exporting}
              className="flex h-14 items-center gap-2 rounded-xl border border-white/25 bg-white/5 px-6 text-sm text-white hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:opacity-60"
            >
              {exporting ? "Exporting…" : "Export"} <Upload size={16} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => navigate("/app/destinations")}
              className="flex h-14 items-center gap-2 rounded-xl bg-brand px-6 text-sm font-medium text-white hover:bg-brand-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <Plus size={16} aria-hidden="true" /> Create Wallet
            </button>
          </div>
        
          {exportError && (
            <p role="alert" className="text-xs text-red-300">
              {exportError}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

/* ---------- onboarding prompt ---------- */

function OnboardingBanner({ needsKyc, onStartSetup }: { needsKyc: boolean; onStartSetup: () => void }) {
  const navigate = useNavigate();
  const isKyc = needsKyc;
  return (
    <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-sky-100 bg-gradient-to-r from-sky-50 to-white p-4 sm:flex-row sm:items-center sm:p-5">
      <div className="flex items-center gap-4">
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-white text-slate-500 shadow-sm">
          <FileText size={22} aria-hidden="true" />
        </span>
        <div>
          <p className="text-sm font-semibold text-brand">{isKyc ? 'Complete KYC' : 'Complete Setup'}</p>
          <p className="text-[13px] text-slate-600">
            {isKyc 
              ? 'Verify your account to unlock splitting and get a dedicated account number' 
              : 'Add your income source, create a wallet, and set your first split rule'}
          </p>
        </div>
      </div>
      <button
        type="button"
        onClick={isKyc ? () => navigate("/app/kyc") : onStartSetup}
        className="h-12 shrink-0 rounded-xl bg-brand px-6 text-sm font-medium text-white hover:bg-brand-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      >
        {isKyc ? 'Complete KYC →' : 'Start Setup →'}
      </button>
    </div>
  );
}

/* ---------- page ---------- */

export default function DashboardPage() {
  const summary = useSummary();
  const profile = useProfile();
  const onboarding = useOnboarding();
  const storeName = useAuthStore((s) => s.user?.firstName);
  const firstName = profile.data?.firstName || storeName || "";
  const needsOnboarding = !onboarding.isLoading && !onboarding.isError && !onboarding.complete;
  const [wizardOpen, setWizardOpen] = useState(false);

  const handleStartSetup = () => setWizardOpen(true);

  return (
    <main>
      <HeroBanner firstName={firstName} needsOnboarding={needsOnboarding} />
      <div className="mx-auto max-w-[1440px] space-y-6 px-4 pb-12 pt-6 sm:px-8 lg:px-11">
        {summary.isError && (
          <div role="alert" className="flex items-center justify-between rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
            We couldn&rsquo;t load your dashboard figures.
            <button type="button" onClick={() => void summary.refetch()} className="font-medium underline">
              Retry
            </button>
          </div>
        )}
        {needsOnboarding && <OnboardingBanner needsKyc={onboarding.needsKyc} onStartSetup={handleStartSetup} />}
        <StatsRow />

        <div className="rounded-[28px] border border-slate-200 bg-white/70 p-3">
          <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_380px]">
            <CashFlowChart />
            <SalaryPartition />
          </div>
        </div>

        <div className="rounded-[28px] border border-slate-200 bg-white/70 p-3">
          <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_380px]">
            <RecentActivity />
            <WalletsCard />
          </div>
        </div>
      </div>
      <SetupWizard open={wizardOpen} startStep={onboarding.startStep} onClose={() => setWizardOpen(false)} />
    </main>
  );
}

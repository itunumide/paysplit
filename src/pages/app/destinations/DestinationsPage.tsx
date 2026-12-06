import { Link, useSearchParams } from "react-router-dom";
import { Plus } from "lucide-react";
import { WalletsTab } from "@/features/destinations/components/WalletsTab";
import { BeneficiariesTab } from "@/features/destinations/components/BeneficiariesTab";
import { WalletFormModal } from "@/features/destinations/components/WalletFormModal";
import { BeneficiaryFormModal } from "@/features/destinations/components/BeneficiaryFormModal";
import { cn } from "@/lib/utils";
import { useState, useEffect, useRef } from "react";
import { PageHeader } from "@/components/shared/PageHeader";

type Tab = "wallets" | "beneficiaries";

export default function DestinationsPage() {
  const [params, setParams] = useSearchParams();
  const tab: Tab = params.get("tab") === "beneficiaries" ? "beneficiaries" : "wallets";
  const [modal, setModal] = useState<"wallet" | "beneficiary" | null>(null);
  const handledNewRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    const n = params.get("new");
    if (n === "wallet" || n === "beneficiary") {
      const key = `${n}-${params.toString()}`;
      if (handledNewRef.current.has(key)) return;
      handledNewRef.current.add(key);
      
      setModal(n);
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          next.delete("new");
          next.set("tab", n === "wallet" ? "wallets" : "beneficiaries");
          return next;
        },
        { replace: true }
      );
    }
  }, [params, setParams]);

  const setTab = (t: Tab) => setParams({ tab: t }, { replace: true });
  const tabClass = (active: boolean) =>
    cn(
      "rounded-lg px-4 py-2 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-brand",
      active ? "bg-slate-200/80 font-medium text-slate-900" : "text-slate-500 hover:text-slate-900"
    );

  return (
    <main className="mx-auto max-w-[1440px] px-4 pb-12 pt-8 sm:px-8 lg:px-11">
      <PageHeader
        title="Destinations"
        breadcrumb={
          <>
            <Link to="/app" className="text-brand hover:underline">
              Dashboard
            </Link>{" "}
            <span className="text-slate-500">/</span> Destinations
          </>
        }
        
      />

      <div className="mt-5 rounded-[28px] border border-slate-200 bg-white/70 p-3 sm:p-5">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="Destination type"
            className="flex rounded-xl border border-slate-200 bg-slate-50 p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={tab === "wallets"}
              onClick={() => setTab("wallets")}
              className={tabClass(tab === "wallets")}
            >
              Wallets
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === "beneficiaries"}
              onClick={() => setTab("beneficiaries")}
              className={tabClass(tab === "beneficiaries")}
            >
              Beneficiary
            </button>
          </div>
          <button
            type="button"
            onClick={() =>
              setModal(tab === "wallets" ? "wallet" : "beneficiary")
            }
            className="flex h-12 items-center gap-2 rounded-xl bg-brand px-5 text-sm font-medium text-white hover:bg-brand-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            <Plus size={16} aria-hidden="true" />{" "}
            {tab === "wallets" ? "Create Wallet" : "Add beneficiary"}
          </button>
        </div>

        {tab === "wallets" ? (
          <WalletsTab onCreate={() => setModal("wallet")} />
        ) : (
          <BeneficiariesTab onAdd={() => setModal("beneficiary")} />
        )}
      </div>

      {modal === "wallet" && <WalletFormModal onClose={() => setModal(null)} />}
      {modal === "beneficiary" && (
        <BeneficiaryFormModal onClose={() => setModal(null)} />
      )}
    </main>
  );
}
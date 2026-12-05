import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import { useSummary } from "@/api/hooks/dashboard";
import { formatNaira } from "@/lib/format";

const R = 100;
const C = 2 * Math.PI * R;

export function SalaryPartition() {
  const { data, isPending } = useSummary();
  const wallets = data?.partitionWallets ?? 0;
  const beneficiaries = data?.partitionBeneficiaries ?? 0;
  const remaining = data?.remaining ?? 0;
  const total = wallets + beneficiaries + remaining;
  const arc = (v: number) => (total > 0 ? (v / total) * C : 0);
  const walletsLen = arc(wallets);
  const benLen = arc(beneficiaries);
  const left = total > 0 ? Math.round((remaining / total) * 100) : null;

  const segments = [
    { len: walletsLen, offset: 0, color: "#2ea6f7" },
    { len: benLen, offset: walletsLen, color: "#0f172a" },
    { len: arc(remaining), offset: walletsLen + benLen, color: "#e5e7eb" },
  ];

  return (
    <section className="rounded-2xl border border-slate-200 bg-slate-50 p-2">
      <div className="flex items-center justify-between px-4 py-3">
        <h2 id="partition-title" className="text-[15px] text-slate-700">
          Salary Partition
        </h2>
        <Link to="/app/split-rules" className="flex items-center gap-0.5 text-sm text-brand hover:underline">
          See rules <ChevronRight size={16} aria-hidden="true" />
        </Link>
      </div>
      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="relative mx-auto size-[240px]">
          <svg viewBox="0 0 240 240" className="size-full -rotate-90" role="img" aria-label={`Salary remaining ${formatNaira(remaining)}`}>
            <circle cx="120" cy="120" r={R} fill="none" stroke="#e5e7eb" strokeWidth="18" />
            {total > 0 &&
              segments.map((s, i) =>
                s.len > 0 ? (
                  <circle
                    key={i}
                    cx="120"
                    cy="120"
                    r={R}
                    fill="none"
                    stroke={s.color}
                    strokeWidth="18"
                    strokeDasharray={`${s.len} ${C - s.len}`}
                    strokeDashoffset={-s.offset}
                  />
                ) : null
              )}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-[11px] text-slate-500">Salary Remaining</span>
            {isPending ? (
              <div className="mt-1 h-7 w-24 animate-pulse rounded-md bg-slate-200/70" />
            ) : (
              <span className="text-2xl font-semibold tracking-tight text-slate-900">{formatNaira(remaining)}</span>
            )}
            <span className="text-[11px] text-slate-500">{left === null ? "-% Left" : `${left}% Left`}</span>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <Link to="/app/destinations" className="flex items-center justify-between border-l-4 border-brand pl-3 text-left">
            <span>
              <span className="block text-base font-semibold text-slate-900">{formatNaira(wallets)}</span>
              <span className="text-[11px] text-slate-500">Wallets</span>
            </span>
            <ChevronRight size={16} aria-hidden="true" className="text-slate-500" />
          </Link>
          <Link to="/app/destinations" className="flex items-center justify-between border-l-4 border-slate-900 pl-3 text-left">
            <span>
              <span className="block text-base font-semibold text-slate-900">{formatNaira(beneficiaries)}</span>
              <span className="text-[11px] text-slate-500">Beneficiaries</span>
            </span>
            <ChevronRight size={16} aria-hidden="true" className="text-slate-500" />
          </Link>
        </div>
      </div>
    </section>
  );
}

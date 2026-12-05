import { useAllRules } from "@/features/split-rules/hooks";

export function SummaryCard() {
  const { data } = useAllRules();

  const active = data?.filter((r: { status: string }) => r.status === "active").length ?? 0;
  const paused = data?.filter((r: { status: string }) => r.status === "paused").length ?? 0;
  const total = data?.length ?? 0;

  return (
    <div className="grid gap-3 sm:grid-cols-3">
      <div className="rounded-2xl border border-slate-200 bg-white p-4">
        <div className="text-xs font-medium text-slate-500">Total Rules</div>
        <div className="mt-1 text-[28px] font-semibold text-slate-900">{total}</div>
      </div>
      <div className="rounded-2xl border border-slate-200 bg-white p-4">
        <div className="text-xs font-medium text-slate-500">Active</div>
        <div className="mt-1 text-[28px] font-semibold text-green-600">{active}</div>
      </div>
      <div className="rounded-2xl border border-slate-200 bg-white p-4">
        <div className="text-xs font-medium text-slate-500">Paused</div>
        <div className="mt-1 text-[28px] font-semibold text-amber-600">{paused}</div>
      </div>
    </div>
  );
}
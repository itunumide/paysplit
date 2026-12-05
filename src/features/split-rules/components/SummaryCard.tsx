import { formatNaira } from '@/lib/format'
import { useActiveRules, useRuleSummary } from '@/features/split-rules/hooks'

export const BAR_COLORS = ['#2fa3f7', '#35e0f0', '#17203a', '#0b4a6f', '#1633a8', '#7cc4fa', '#8b5cf6', '#f59e0b']

export function SummaryCard() {
  const summary = useRuleSummary()
  const active = useActiveRules()
  const s = summary.data
  const rules = active.data?.items ?? []
  const base = s?.salaryBaseline ?? 0
  const totalAllocated = s?.totalAllocated ?? 0
  const remainder = s?.remainder ?? 0
  const pct = base ? Math.min(100, Math.round((totalAllocated / base) * 100)) : 0

  // Percentage rules use their percent directly; fixed rules are kobo against the baseline.
  const segments = rules.map((r, i) => ({
    id: r.id, name: r.name, color: BAR_COLORS[i % BAR_COLORS.length],
    width: r.method === 'percentage' ? r.value : base ? (r.value / base) * 100 : 0,
  }))

  return (
    <section className="rounded-2xl bg-linear-to-b from-[#eaf5ff] to-[#f6fbff] p-6">
      <div className="flex flex-wrap justify-between gap-5">
        <div>
          <p className="text-xs text-slate-500">Monthly salary baseline</p>
          <p className="mt-1 text-3xl font-semibold text-slate-900">{summary.isLoading ? '…' : formatNaira(base)}</p>
        </div>
        <div className="flex gap-8 text-right">
          <div>
            <p className="text-xs text-slate-500">Total allocated</p>
            <p className="mt-0.5 font-semibold text-slate-900">{formatNaira(totalAllocated)}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Spend account remainder</p>
            <p className="mt-0.5 font-semibold text-green-600">{formatNaira(remainder)}</p>
          </div>
        </div>
      </div>

      {summary.isError ? (
        <p className="mt-5 text-sm text-red-600">Couldn't load your salary summary. Refresh to try again.</p>
      ) : (
        <>
          <div className="mb-2 mt-5 flex justify-between text-xs text-slate-500">
            <span>Allocation progress: <b className="font-semibold text-slate-900">{pct}% of salary</b></span>
            <span>{formatNaira(remainder)} unallocated</span>
          </div>
          <div className="flex h-3.5 overflow-hidden rounded-full bg-slate-200" role="img" aria-label="Salary allocation by rule">
            {segments.map((x) => (
              <span key={x.id} title={x.name} style={{ width: `${x.width}%`, background: x.color }} />
            ))}
          </div>
          <ul className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1.5 text-xs">
            {segments.map((x) => (
              <li key={x.id} className="flex items-center gap-1.5">
                <span className="size-2 rounded-full" style={{ background: x.color }} />{x.name}
              </li>
            ))}
            <li className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-slate-300" />Spend balance</li>
          </ul>
        </>
      )}
    </section>
  )
}
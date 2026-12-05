import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Search } from 'lucide-react'
import { toast } from 'sonner'
import { getErrorMessage } from '@/lib/errors'
import { DeleteRuleDialog } from '@/features/split-rules/components/DeleteRuleDialog'
import { RuleDetailDialog } from '@/features/split-rules/components/RuleDetailDialog'
import { RuleFormDialog } from '@/features/split-rules/components/RuleFormDialog'
import { RulesTable } from '@/features/split-rules/components/RulesTable'
import { SummaryCard } from '@/features/split-rules/components/SummaryCard'
import { useRules, useUpdateRule } from '@/features/split-rules/hooks'
import type { SplitRule, StatusFilter } from '@/features/split-rules/types'

const LIMIT = 10
const TABS: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: 'All' }, { value: 'active', label: 'Active' }, { value: 'paused', label: 'Paused' },
]

function useDebounced<T>(value: T, ms = 300) {
  const [v, setV] = useState(value)
  useEffect(() => { const t = setTimeout(() => setV(value), ms); return () => clearTimeout(t) }, [value, ms])
  return v
}

export default function SplitRulesPage() {
  const [status, setStatus] = useState<StatusFilter>('all')
  const [searchInput, setSearchInput] = useState('')
  const search = useDebounced(searchInput.trim())
  const [page, setPage] = useState(1)

  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<SplitRule | null>(null)
  const [viewing, setViewing] = useState<SplitRule | null>(null)
  const [deleting, setDeleting] = useState<SplitRule | null>(null)

  const rules = useRules({ page, limit: LIMIT, status, search })
  const update = useUpdateRule()
  const items = rules.data?.items ?? []
  const total = rules.data?.total ?? 0
  const from = total ? (page - 1) * LIMIT + 1 : 0
  const to = Math.min(page * LIMIT, total)

  useEffect(() => setPage(1), [status, search])
  useEffect(() => { if (page > 1 && !rules.isFetching && items.length === 0) setPage((p) => p - 1) }, [items.length, page, rules.isFetching])

  const openForm = (r: SplitRule | null) => { setEditing(r); setFormOpen(true) }

  const toggle = async (r: SplitRule) => {
    const next = r.status === 'active' ? 'paused' : 'active'
    try {
      await update.mutateAsync({
        id: r.id,
        body: {
          name: r.name,
          priority: r.priority,
          destinationType: r.destinationType,
          method: r.method,
          value: r.method === 'fixed' ? r.value : r.value,
          ...(r.destinationType === 'wallet' ? { walletId: r.destinationId } : { beneficiaryId: r.destinationId }),
          status: next,
        },
      })
      toast.success(next === 'paused' ? 'Rule paused' : 'Rule resumed')
    } catch (e) {
      toast.error(getErrorMessage(e))
    }
  }

  return (
    <main className="mx-auto max-w-6xl space-y-5 px-5 py-7">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-semibold text-slate-900">Split Rules</h1>
          <p className="mt-1 text-xs text-slate-500"><Link to="/dashboard" className="text-[#2fa3f7]">Dashboard</Link> / Split Rules</p>
        </div>
        <button onClick={() => openForm(null)} className="flex items-center gap-2 rounded-lg bg-[#2fa3f7] px-5 py-3 text-sm font-medium text-white hover:bg-[#1d8de0]">
          <Plus className="size-4" /> Add New Rule
        </button>
      </div>

      <SummaryCard />

      <section className="rounded-2xl border border-slate-200 bg-slate-50/60 p-3">
        <div className="flex flex-wrap items-center justify-between gap-3 px-2 pb-3 pt-3.5">
          <h2 className="text-[15px] font-semibold">All salary rules</h2>
          <div className="flex flex-wrap gap-2.5">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search" value={searchInput} onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search rule or destination" aria-label="Search rules"
                className="w-56 rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-[#2fa3f7]"
              />
            </div>
            <div role="tablist" className="inline-flex rounded-lg bg-slate-100 p-0.5">
              {TABS.map((t) => (
                <button
                  key={t.value} role="tab" aria-selected={status === t.value} onClick={() => setStatus(t.value)}
                  className={`rounded-md px-3 py-1.5 text-[13px] ${status === t.value ? 'bg-white font-semibold shadow-sm' : ''}`}
                >{t.label}</button>
              ))}
            </div>
          </div>
        </div>

        {rules.isError && (
          <p role="alert" className="mx-2 mb-3 rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-700">
            {getErrorMessage(rules.error)} <button className="underline" onClick={() => rules.refetch()}>Try again</button>
          </p>
        )}

        <RulesTable
          rules={items} loading={rules.isLoading} filtered={!!search || status !== 'all'}
          onView={setViewing} onEdit={openForm} onToggle={toggle} onDelete={setDeleting}
        />

        <div className="flex items-center justify-between px-2 pb-1 pt-3 text-xs text-slate-500">
          <span>Showing {from}–{to} of {total} rule{total === 1 ? '' : 's'}</span>
          <div className="flex gap-1.5">
            <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="rounded-md border border-slate-200 bg-white px-2.5 py-1 disabled:opacity-40">Previous</button>
            <button disabled={to >= total} onClick={() => setPage((p) => p + 1)} className="rounded-md border border-slate-200 bg-white px-2.5 py-1 disabled:opacity-40">Next</button>
          </div>
        </div>
      </section>

      <RuleFormDialog open={formOpen} onOpenChange={setFormOpen} rule={editing} />
      <RuleDetailDialog rule={viewing} onClose={() => setViewing(null)} />
      <DeleteRuleDialog rule={deleting} onClose={() => setDeleting(null)} />
    </main>
  )
}
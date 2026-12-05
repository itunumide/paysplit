import { Columns2, Pause, Pencil, Play, Trash2 } from 'lucide-react'
import { formatDate, formatNaira } from '@/lib/format'
import type { SplitRule } from '@/features/split-rules/types'
import { ruleValue } from './RuleDetailDialog'

interface Props {
  rules: SplitRule[]
  loading: boolean
  filtered: boolean
  onView: (r: SplitRule) => void
  onEdit: (r: SplitRule) => void
  onToggle: (r: SplitRule) => void
  onDelete: (r: SplitRule) => void
}

const iconBtn = 'grid rounded-md p-1.5 text-slate-600 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-[#2fa3f7]'

export function RulesTable({ rules, loading, filtered, onView, onEdit, onToggle, onDelete }: Props) {
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
      <table className="w-full min-w-190 border-collapse text-[13px]">
        <thead>
          <tr className="text-left text-xs text-slate-500">
            {['Priority', 'Rule name', 'Destination', 'Method', 'Status', 'Date created', 'Allocated this month', 'Action'].map((h) => (
              <th key={h} className="px-4 py-3.5 font-normal">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {loading && Array.from({ length: 3 }, (_, i) => (
            <tr key={i} className="border-t border-slate-100"><td colSpan={8} className="px-4 py-4"><div className="h-4 animate-pulse rounded bg-slate-100" /></td></tr>
          ))}
          {!loading && rules.length === 0 && (
            <tr className="border-t border-slate-100">
              <td colSpan={8} className="px-4 py-12 text-center text-slate-500">
                <b className="mb-1 block font-semibold text-slate-900">{filtered ? 'No rules match' : 'No split rules yet'}</b>
                {filtered ? 'Try a different search or filter.' : 'Add a rule to decide where each salary goes.'}
              </td>
            </tr>
          )}
          {rules.map((r) => (
            <tr key={r.id} className="border-t border-slate-100">
              <td className="px-4 py-3">{r.priority}</td>
              <td className="px-4 py-3">{r.name}</td>
              <td className="px-4 py-3">{r.destinationName}<div className="text-xs text-slate-500">{r.destinationType === 'wallet' ? 'Wallet' : 'Beneficiary'}</div></td>
              <td className="px-4 py-3">{ruleValue(r)}</td>
              <td className="px-4 py-3">
                <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${r.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                  {r.status === 'active' ? 'Active' : 'Paused'}
                </span>
              </td>
              <td className="px-4 py-3">{r.createdAt ? formatDate(r.createdAt) : '–'}</td>
              <td className="px-4 py-3 font-semibold">{formatNaira(r.allocatedThisMonth)}</td>
              <td className="px-4 py-3">
                <div className="flex gap-1">
                  <button className={iconBtn} aria-label={`View ${r.name}`} title="View" onClick={() => onView(r)}><Columns2 className="size-4" /></button>
                  <button className={iconBtn} aria-label={`Edit ${r.name}`} title="Edit" onClick={() => onEdit(r)}><Pencil className="size-4" /></button>
                  <button className={iconBtn} aria-label={`${r.status === 'active' ? 'Pause' : 'Resume'} ${r.name}`} title={r.status === 'active' ? 'Pause' : 'Resume'} onClick={() => onToggle(r)}>
                    {r.status === 'active' ? <Pause className="size-4" /> : <Play className="size-4" />}
                  </button>
                  <button className={`${iconBtn} text-red-600`} aria-label={`Delete ${r.name}`} title="Delete" onClick={() => onDelete(r)}><Trash2 className="size-4" /></button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
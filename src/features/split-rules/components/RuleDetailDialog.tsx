import { formatDate, formatNaira } from '@/lib/format'
import type { SplitRule } from '@/features/split-rules/types'
import { Modal } from '@/components/shared/Modal'

export const ruleValue = (r: SplitRule) => (r.method === 'percentage' ? `${r.value}%` : formatNaira(r.value))

export function RuleDetailDialog({ rule, onClose }: { rule: SplitRule | null; onClose: () => void }) {
  const rows: [string, string][] = rule
    ? [
        ['Destination', `${rule.destinationName} (${rule.destinationType})`],
        ['Method', rule.method === 'percentage' ? 'Percentage' : 'Fixed amount'],
        ['Value', ruleValue(rule)],
        ['Priority', String(rule.priority)],
        ['Status', rule.status === 'active' ? 'Active' : 'Paused'],
        ['Created', rule.createdAt ? formatDate(rule.createdAt) : '–'],
        ['Allocated this month', formatNaira(rule.allocatedThisMonth)],
      ]
    : []
  return (
    <Modal open={!!rule} onOpenChange={(o: boolean) => !o && onClose()} title="Rule details" description={rule?.name}>
      <dl className="grid grid-cols-[140px_1fr] gap-x-3 gap-y-2.5 text-sm">
        {rows.map(([k, v]) => (<div key={k} className="contents"><dt className="text-slate-500">{k}</dt><dd>{v}</dd></div>))}
      </dl>
      <button onClick={onClose} className="mt-6 w-full rounded-lg border border-slate-200 py-3 text-sm hover:bg-slate-50">Close</button>
    </Modal>
  )
}
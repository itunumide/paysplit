import { toast } from 'sonner'
import { getErrorMessage } from '@/lib/errors'
import { useDeleteRule } from '@/features/split-rules/hooks'
import type { SplitRule } from '@/features/split-rules/types'
import { Modal } from '@/components/shared/Modal'

export function DeleteRuleDialog({ rule, onClose }: { rule: SplitRule | null; onClose: () => void }) {
  const del = useDeleteRule()
  const confirm = async () => {
    if (!rule) return
    try {
      await del.mutateAsync(rule.id)
      toast.success('Rule deleted')
      onClose()
    } catch (e) {
      toast.error(getErrorMessage(e))
    }
  }
  return (
    <Modal open={!!rule} onOpenChange={(o: boolean) => !o && onClose()} title="Delete this rule?" description={rule ? `“${rule.name}” will stop running. Past transactions stay in your history.` : ''}>
      <div className="grid grid-cols-2 gap-3">
        <button onClick={onClose} className="rounded-lg border border-slate-200 py-3 text-sm hover:bg-slate-50">Keep rule</button>
        <button onClick={confirm} disabled={del.isPending} className="rounded-lg bg-red-600 py-3 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-60">
          {del.isPending ? 'Deleting…' : 'Delete rule'}
        </button>
      </div>
    </Modal>
  )
}
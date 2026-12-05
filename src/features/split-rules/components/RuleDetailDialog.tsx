import { formatNaira } from "@/lib/format";
import { Modal, ModalHeader } from "@/components/shared/Modal";
import type { SplitRule } from "../types";

interface RuleDetailDialogProps {
  rule: SplitRule | null;
  onClose: () => void;
}

export function RuleDetailDialog({ rule, onClose }: RuleDetailDialogProps) {
  if (!rule) return null;

  return (
    <Modal open={!!rule} onClose={onClose} size="lg" hideClose>
      <ModalHeader title={rule.name} subtitle={`Priority ${rule.priority} · ${rule.status}`} />
      <div className="px-6 pb-6">
        <dl className="space-y-4 text-sm">
          <div className="grid grid-cols-2 gap-x-4 gap-y-3">
            <dt className="text-slate-500">Destination Type</dt>
            <dd className="font-medium capitalize">{rule.destinationType}</dd>

            <dt className="text-slate-500">Destination ID</dt>
            <dd className="font-medium">{rule.destinationId}</dd>

            <dt className="text-slate-500">Method</dt>
            <dd className="font-medium capitalize">{rule.method}</dd>

            <dt className="text-slate-500">Value</dt>
            <dd className="font-medium">
              {rule.method === "fixed" ? formatNaira(rule.value) : `${rule.value}%`}
            </dd>

            <dt className="text-slate-500">Status</dt>
            <dd className="font-medium capitalize">{rule.status}</dd>

            <dt className="text-slate-500">Created</dt>
            <dd className="font-medium">{new Date(rule.createdAt).toLocaleDateString()}</dd>

            <dt className="text-slate-500">Updated</dt>
            <dd className="font-medium">{new Date(rule.updatedAt).toLocaleDateString()}</dd>
          </div>
        </dl>
      </div>
    </Modal>
  );
}
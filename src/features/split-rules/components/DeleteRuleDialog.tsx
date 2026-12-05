import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { Modal, ModalHeader, ModalButton } from "@/components/shared/Modal";
import { deleteSplitRule } from "@/api/endpoints/split-rules";
import { getErrorMessage } from "@/lib/errors";
import type { SplitRule } from "../types";

interface DeleteRuleDialogProps {
  rule: SplitRule | null;
  onClose: () => void;
}

export function DeleteRuleDialog({ rule, onClose }: DeleteRuleDialogProps) {
  const mutation = useMutation({ mutationFn: deleteSplitRule });

  const handleDelete = async () => {
    if (!rule) return;
    try {
      await mutation.mutateAsync(rule.id);
      toast.success("Rule deleted");
      onClose();
    } catch (e) {
      toast.error(getErrorMessage(e));
    }
  };

  if (!rule) return null;

  return (
    <Modal open={!!rule} onClose={onClose} size="sm" hideClose>
      <ModalHeader title="Delete Split Rule" subtitle="This action cannot be undone." />
      <div className="px-6 pb-6">
        <p className="text-sm text-slate-600">
          Are you sure you want to delete <span className="font-medium">{rule.name}</span>?
        </p>
        <div className="mt-6 flex gap-3">
          <ModalButton variant="outline" onClick={onClose} className="flex-1">
            Cancel
          </ModalButton>
          <ModalButton variant="primary" onClick={handleDelete} loading={mutation.isPending} className="flex-1">
            {mutation.isPending ? "Deleting…" : "Delete"}
          </ModalButton>
        </div>
      </div>
    </Modal>
  );
}
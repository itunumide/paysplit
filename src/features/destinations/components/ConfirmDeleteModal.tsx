import { Modal, MODAL_TITLE_ID, ModalButton } from "@/components/shared/Modal";

export function ConfirmDeleteModal({
  title,
  message,
  busy,
  error,
  onConfirm,
  onCancel,
}: {
  title: string;
  message: string;
  busy: boolean;
  error: string | null;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <Modal open onClose={onCancel} size="xs" hideClose>
      <div className="px-6 pb-4 pt-7">
        <h2 id={MODAL_TITLE_ID} className="text-lg font-semibold text-slate-900">{title}</h2>
        <p className="mt-1 text-sm text-slate-500">{message}</p>
        {error && <p role="alert" className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
      </div>
      <div className="grid grid-cols-2 gap-3 border-t border-slate-100 px-6 py-4">
        <ModalButton variant="outline" type="button" className="h-12" onClick={onCancel}>Cancel</ModalButton>
        <ModalButton type="button" className="h-12 bg-red-600 hover:bg-red-700" loading={busy} onClick={onConfirm}>Delete</ModalButton>
      </div>
    </Modal>
  );
}
import { Modal, MODAL_TITLE_ID, ModalButton } from "@/components/shared/Modal";
import { SuccessHero } from "@/components/shared/SuccessHero";

export function IdentityApprovedModal({ idLabel, onContinue }: { idLabel: string; onContinue: () => void }) {
  return (
    <Modal open onClose={onContinue} size="sm" hideClose>
      <SuccessHero />
      <div className="px-6 text-center">
        <h2 id={MODAL_TITLE_ID} className="text-xl font-semibold tracking-tight text-slate-900">
          Identity Approved
        </h2>
        <p className="mt-1 text-[13px] text-slate-500">
          Your {idLabel} and liveness check have been authenticated by the provider.
        </p>
      </div>
      <div className="mt-6 border-t border-slate-100 p-5">
        <ModalButton type="button" onClick={onContinue}>
          Continue to Setup Checklist
        </ModalButton>
      </div>
    </Modal>
  );
}

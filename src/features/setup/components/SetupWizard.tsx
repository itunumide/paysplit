import { useState } from 'react'
import { toast } from 'sonner'
import { Modal, MODAL_TITLE_ID } from '@/components/shared/Modal'
import { IncomeStep } from './IncomeStep'
import { RecipientStep } from './RecipientStep'
import { RuleStep } from './RuleStep'
import { Stepper } from './Stepper'
import { WalletStep } from './WalletStep'

interface Props {
  open: boolean
  /** step to resume at, from useSetupProgress().data.startStep */
  startStep?: number
  /** "Finish later" / Esc. Progress is already saved step by step. */
  onClose: () => void
  /** Setup finished: first split rule is active. */
  onComplete?: () => void
}

export function SetupWizard({ open, startStep = 0, onClose, onComplete }: Props) {
  const [step, setStep] = useState(startStep)
  const [walletId, setWalletId] = useState<string | null>(null)
  const [savedRecipient, setSavedRecipient] = useState<string | null>(null)

  // Reset to the resume step each time the wizard (re)opens.
  const [wasOpen, setWasOpen] = useState(open)
  if (open !== wasOpen) {
    setWasOpen(open)
    if (open) setStep(startStep)
  }
  const next = () => setStep((s) => Math.min(s + 1, 3))
  const back = () => setStep((s) => Math.max(s - 1, 0))

  const complete = () => {
    toast.success('Setup complete. Your salary split is live.')
    onComplete?.()
    onClose()
  }

  return (
    <Modal open={open} onClose={onClose} size="sm" hideClose>
      <header className="bg-linear-to-b from-slate-100 to-white px-7 pb-2 pt-8 text-center">
        <h2 id={MODAL_TITLE_ID} className="text-xl font-semibold text-slate-900">Configure your Salary Partitions</h2>
        <p className="mb-6 mt-1.5 text-xs text-slate-500">Complete 4 steps to activate automated payroll distribution.</p>
        <Stepper current={step} />
      </header>

      <div className="px-7 pb-7 pt-1">
        {step === 0 && <IncomeStep onNext={next} />}
        {step === 1 && <WalletStep walletId={walletId} onSaved={(id) => { setWalletId(id); next() }} onBack={back} />}
        {step === 2 && <RecipientStep saved={savedRecipient} onSaved={setSavedRecipient} onNext={next} onBack={back} />}
        {step === 3 && <RuleStep onBack={back} onComplete={complete} />}
        <button onClick={onClose} className="mx-auto mt-4 block text-xs text-slate-500 hover:text-slate-900">Finish later</button>
      </div>
    </Modal>
  )
}
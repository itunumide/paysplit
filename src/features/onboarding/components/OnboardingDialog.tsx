import { Dialog } from '@base-ui/react/dialog'
import { Check, X } from 'lucide-react'
import { useOnboarding, type OnboardingStep } from '../hooks'
import { ProgressRing } from './ProgressRing'

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  onStartKyc: () => void
  onStartSetup: () => void
}

const ACTION_LABEL = { todo: 'Start', continue: 'Continue', retry: 'Retry' } as const

function StepRow({ step, onAction }: { step: OnboardingStep; onAction?: () => void }) {
  return (
    <li className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 px-4 py-4">
      <div className="min-w-0">
        <p className="text-[15px] font-medium text-slate-900">{step.title}</p>
        <p className="mt-0.5 text-xs text-slate-500">{step.description}</p>
      </div>

      {step.state === 'done' && (
        <span className="flex shrink-0 items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 text-xs text-slate-500">
          <span className="grid size-4 place-items-center rounded-full bg-green-600 text-white"><Check className="size-3" strokeWidth={3} /></span>Done
        </span>
      )}
      {step.state === 'review' && <span className="shrink-0 rounded-full bg-amber-100 px-3 py-1.5 text-xs text-amber-700">In review</span>}
      {(step.state === 'todo' || step.state === 'continue' || step.state === 'retry') && (
        <button
          onClick={onAction} aria-label={`${ACTION_LABEL[step.state]}: ${step.title}`}
          className="shrink-0 rounded-md bg-[#2fa3f7] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#1d8de0]"
        >{ACTION_LABEL[step.state]}</button>
      )}
    </li>
  )
}

export function OnboardingDialog({ open, onOpenChange, onStartKyc, onStartSetup }: Props) {
  const ob = useOnboarding()
  const actions: Record<OnboardingStep['id'], (() => void) | undefined> = {
    signup: undefined,
    kyc: () => { onOpenChange(false); onStartKyc() },
    setup: () => { onOpenChange(false); onStartSetup() },
  }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-[2px] transition-opacity data-[ending-style]:opacity-0 data-[starting-style]:opacity-0" />
        <Dialog.Popup className="fixed right-4 top-20 z-50 w-[calc(100%-2rem)] max-w-95 rounded-3xl bg-white p-1.5 shadow-xl outline-none transition-all data-[ending-style]:-translate-y-2 data-[ending-style]:opacity-0 data-[starting-style]:-translate-y-2 data-[starting-style]:opacity-0 sm:right-8">
          <div className="flex items-center justify-between px-4 pb-2.5 pt-3">
            <Dialog.Title className="text-sm text-slate-800">Complete Onboarding</Dialog.Title>
            <Dialog.Close aria-label="Close" className="rounded-md p-1 text-slate-500 hover:bg-slate-100"><X className="size-4" /></Dialog.Close>
          </div>

          <div className="rounded-2xl border border-slate-200">
            <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-4 py-4">
              <div>
                <h2 className="text-xl font-medium leading-tight text-slate-950">Complete your account setup</h2>
                <Dialog.Description className="mt-2 text-[11px] leading-snug text-slate-600">
                  Verify your account to upgrade to Tier 2. Unlock splitting and get a dedicated account number.
                </Dialog.Description>
              </div>
              <ProgressRing percent={ob.percent} />
            </div>

            <div className="p-3">
              {ob.isError ? (
                <p role="alert" className="rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-700">
                  Couldn't load your progress. <button className="underline" onClick={ob.refetch}>Try again</button>
                </p>
              ) : ob.isLoading ? (
                <div className="space-y-3" aria-label="Loading progress">
                  {[0, 1, 2].map((i) => <div key={i} className="h-17 animate-pulse rounded-2xl bg-slate-100" />)}
                </div>
              ) : (
                <ul className="space-y-3">
                  {ob.steps.map((s) => <StepRow key={s.id} step={s} onAction={actions[s.id]} />)}
                </ul>
              )}
            </div>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
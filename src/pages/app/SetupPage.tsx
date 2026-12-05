import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Check } from 'lucide-react'
import { ModalButton } from '@/components/shared/Modal'
import { PageHeader } from '@/components/shared/PageHeader'
import { SetupWizard } from '@/features/setup/components/SetupWizard'
import { useSetupProgress } from '@/features/setup/hooks'

export default function SetupPage() {
  const navigate = useNavigate()
  const progress = useSetupProgress()
  const complete = progress.data?.complete ?? false

  // The wizard opens automatically while setup is unfinished, unless dismissed.
  const [dismissed, setDismissed] = useState(false)
  const [manualOpen, setManualOpen] = useState(false)
  const open = manualOpen || (!!progress.data && !complete && !dismissed)

  const close = () => { setManualOpen(false); setDismissed(true) }

  return (
    <main className="mx-auto max-w-3xl space-y-6 px-4 py-8 sm:px-8">
      <PageHeader
        title="Setup Checklist"
        description="Set up your salary partitions so PaySplit can distribute your pay automatically."
        actions={
          <Link to="/app" className="text-sm text-[#2fa3f7] hover:underline">Back to Dashboard</Link>
        }
      />

      {progress.isPending && <p role="status" className="text-sm text-slate-500">Loading your setup progress…</p>}

      {progress.isError && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          We couldn&rsquo;t load your setup progress. <button type="button" onClick={() => void progress.refetch()} className="font-medium underline">Try again</button>
        </p>
      )}

      {complete ? (
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-green-100 bg-green-50/60 px-6 py-12 text-center">
          <span className="grid size-14 place-items-center rounded-full bg-green-100 text-green-600"><Check size={30} aria-hidden="true" /></span>
          <div>
            <p className="text-lg font-semibold text-slate-900">You&rsquo;re all set</p>
            <p className="mt-1 text-sm text-slate-600">Your salary split is live and will run on your next payday.</p>
          </div>
          <div className="mt-2 flex gap-3">
            <ModalButton variant="outline" type="button" onClick={() => setManualOpen(true)}>Review setup</ModalButton>
            <ModalButton type="button" onClick={() => navigate('/app')}>Go to Dashboard</ModalButton>
          </div>
        </div>
      ) : (
        !progress.isPending && (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center">
            <p className="text-sm text-slate-600">Finish the setup checklist to activate your salary split.</p>
            <ModalButton type="button" onClick={() => setManualOpen(true)} className="mx-auto mt-4 max-w-xs">Continue setup</ModalButton>
          </div>
        )
      )}

      <SetupWizard open={open} startStep={progress.data?.startStep} onClose={close} onComplete={close} />
    </main>
  )
}
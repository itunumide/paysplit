import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { SetupWizard } from '../../setup/components/SetupWizard'
import { useOnboarding } from '../hooks'
import { OnboardingDialog } from './OnboardingDialog'

export function OnboardingEntry() {
  const [open, setOpen] = useState(false)
  const [wizardOpen, setWizardOpen] = useState(false)
  const navigate = useNavigate()
  const ob = useOnboarding()

  if (ob.isLoading || ob.isError || ob.complete) return null

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="hidden items-center gap-2 rounded-lg border border-[#2fa3f7]/40 bg-[#eaf5ff] px-3 py-2 text-xs font-medium text-[#1d8de0] hover:bg-[#dcefff] sm:flex"
      >
        Complete setup &middot; {ob.percent}%
      </button>

      <OnboardingDialog
        open={open} onOpenChange={setOpen}
        onStartKyc={() => navigate('/kyc')}
        onStartSetup={() => setWizardOpen(true)}
      />
      <SetupWizard open={wizardOpen} startStep={ob.startStep} onClose={() => setWizardOpen(false)} />
    </>
  )
}
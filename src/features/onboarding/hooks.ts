import { useQuery } from '@tanstack/react-query'
import { useSetupProgress } from '../setup/hooks'
import { fetchKycState, type KycState } from './api'

export type StepState = 'done' | 'todo' | 'continue' | 'retry' | 'review'
export interface OnboardingStep { id: 'signup' | 'kyc' | 'setup'; title: string; description: string; state: StepState }

const KYC_TO_STEP: Record<KycState, StepState> = {
  approved: 'done', review: 'review', retry: 'retry', in_progress: 'continue', not_started: 'todo',
}

export function useOnboarding() {
  const progress = useSetupProgress()
  const kyc = useQuery({ queryKey: ['kyc', 'status'], queryFn: fetchKycState })

  const kycState = kyc.data ? KYC_TO_STEP[kyc.data] : 'todo'
  const setupDone = !!progress.data?.complete

  const steps: OnboardingStep[] = [
    { id: 'signup', title: 'Signup Account', description: 'Create your Paysplit account', state: 'done' },
    { id: 'kyc', title: 'Complete KYC', description: 'Verify using a government-issued ID', state: kycState },
    { id: 'setup', title: 'Setup Checklist', description: 'Add salary source and set your first rule.', state: setupDone ? 'done' : 'todo' },
  ]

  const fallback = Math.round((steps.filter((s) => s.state === 'done').length / steps.length) * 100)
  const apiPercent = progress.data?.percent
  const percent = Math.round(Number.isFinite(apiPercent) ? (apiPercent as number) : fallback)

  return {
    steps,
    percent: Math.min(100, Math.max(0, percent)),
    startStep: progress.data?.startStep ?? 0,
    complete: steps.every((s) => s.state === 'done'),
    needsKyc: kycState !== 'done',
    needsSetup: !setupDone,
    isLoading: progress.isLoading || kyc.isLoading,
    isError: progress.isError || kyc.isError,
    refetch: () => { progress.refetch(); kyc.refetch() },
  }
}
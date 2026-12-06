import { api } from '@/api/client'

export type KycState = 'not_started' | 'in_progress' | 'review' | 'retry' | 'approved'

type Any = any

export async function fetchKycState(): Promise<KycState> {
  const { data } = await api.get<Any>('/kyc/status')
  const raw = String(data?.status ?? data?.overallStatus ?? data?.kycStatus ?? data?.overall ?? '').toLowerCase().replace(/[\s-]+/g, '_')
  if (['approved', 'verified', 'completed'].includes(raw) || data?.approved === true) return 'approved'
  if (['pending', 'pending_review', 'in_review', 'review'].includes(raw)) return 'review'
  if (['rejected', 'failed', 'action_required', 're_verification_required'].includes(raw)) return 'retry'
  if (['in_progress', 'started'].includes(raw)) return 'in_progress'
  return 'not_started'
}
import { useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { clearAdminToken } from '@/lib/admin-api'
import { outlineBtn } from '../../profile/components/ui'
import type { AdminProfile } from '../api'

export function AdminProfileCard({ profile }: { profile: AdminProfile }) {
  const navigate = useNavigate()
  const qc = useQueryClient()
  const initials = `${profile.firstName[0] ?? ''}${profile.lastName[0] ?? ''}`.toUpperCase() || 'A'
  const created = profile.createdAt ? profile.createdAt.slice(0, 10) : '–'

  const signOut = () => {
    clearAdminToken()
    qc.clear()
    navigate('/admin/login', { replace: true })
  }

  return (
    <section className="rounded-2xl bg-linear-to-b from-[#eaf5ff] to-[#f6fbff] p-5">
      <div className="flex items-center gap-4">
        <div aria-hidden className="grid size-16 place-items-center rounded-full bg-slate-900 text-lg font-semibold text-white ring-4 ring-white">{initials}</div>
        <div>
          <p className="text-[22px] leading-tight text-slate-900">{profile.firstName} {profile.lastName}</p>
          <p className="text-xs text-slate-500">{profile.roleLabel}</p>
        </div>
      </div>

      <dl className="mt-6 space-y-3 border-t border-slate-200/70 pt-5 text-xs">
        <div className="flex items-center justify-between gap-3">
          <dt className="text-slate-500">Account ID:</dt>
          <dd className="truncate text-[13px] font-medium text-slate-900">{profile.accountId || '–'}</dd>
        </div>
        <div className="flex items-center justify-between gap-3">
          <dt className="text-slate-500">Created:</dt>
          <dd className="text-[13px] font-medium text-slate-900">{created}</dd>
        </div>
      </dl>

      <button onClick={signOut} className={`${outlineBtn} mt-5 w-full bg-white py-3.5`}>Sign Out</button>
    </section>
  )
}

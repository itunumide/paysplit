import { Link } from 'react-router-dom'
import { errorMessage } from '@/lib/api'
import { AdminPasswordForm } from '../components/AdminPasswordForm'
import { AdminPersonalForm } from '../components/AdminPersonalForm'
import { AdminProfileCard } from '../components/AdminProfileCard'
import { useAdminProfile } from '../hooks'

export default function AdminSettingsPage() {
  const { data: profile, isLoading, isError, error, refetch } = useAdminProfile()

  return (
    <main className="mx-auto max-w-350 px-6 py-7">
      <h1 className="text-[22px] font-medium text-slate-900">Setting</h1>
      <p className="mb-5 mt-1 text-xs text-slate-500"><Link to="/admin" className="text-[#2fa3f7]">Dashboard</Link> / Setting</p>

      {isLoading && <div className="h-96 animate-pulse rounded-3xl bg-slate-100" aria-label="Loading settings" />}
      {isError && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-700">
          {errorMessage(error)} <button className="underline" onClick={() => refetch()}>Try again</button>
        </p>
      )}

      {profile && (
        <div className="grid items-start gap-5 rounded-3xl border border-slate-200 bg-white/60 p-4 lg:grid-cols-[360px_1fr]">
          <AdminProfileCard profile={profile} />
          <div className="space-y-5 rounded-2xl bg-slate-100/70 p-4">
            <AdminPersonalForm profile={profile} />
            <AdminPasswordForm profile={profile} />
          </div>
        </div>
      )}
    </main>
  )
}

import { Link } from 'react-router-dom'
import { getErrorMessage } from '@/lib/errors'
import { AccountDetailsCard } from '@/features/profile/components/AccountDetailsCard'
import { IncomeForm } from '@/features/profile/components/IncomeForm'
import { NotificationsCard } from '@/features/profile/components/NotificationsCard'
import { PersonalDetailsForm } from '@/features/profile/components/PersonalDetailsForm'
import { ProfileCard } from '@/features/profile/components/ProfileCard'
import { SecurityCard } from '@/features/profile/components/SecurityCard'
import { SupportCard } from '@/features/profile/components/SupportCard'
import { WalletsList } from '@/features/profile/components/WalletsList'
import { useProfile } from '@/features/profile/hooks'
import { NotificationList } from '@/features/notifications/components'

export default function ProfileSettingsPage() {
  const { data: profile, isLoading, isError, error, refetch } = useProfile()

  return (
    <main className="mx-auto max-w-6xl px-5 py-7">
      <h1 className="text-[22px] font-semibold text-slate-900">Profile &amp; Setting</h1>
      <p className="mb-5 mt-1 text-xs text-slate-500"><Link to="/app" className="text-[#2fa3f7]">Dashboard</Link> / Profile &amp; Setting</p>

      {isLoading && <div className="h-96 animate-pulse rounded-2xl bg-slate-100" aria-label="Loading profile" />}
      {isError && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-700">
          {getErrorMessage(error)} <button className="underline" onClick={() => refetch()}>Try again</button>
        </p>
      )}

      {profile && (
        <div className="grid gap-5 rounded-3xl border border-slate-200 bg-slate-50/60 p-4 lg:grid-cols-[340px_1fr]">
          <aside className="space-y-5">
            <ProfileCard profile={profile} />
            <div className="space-y-5 rounded-2xl bg-slate-100/70 p-3">
              <AccountDetailsCard profile={profile} />
              <WalletsList />
              <SupportCard />
            </div>
          </aside>
          <div className="space-y-5 rounded-2xl bg-slate-100/70 p-4">
            <PersonalDetailsForm profile={profile} />
            <IncomeForm profile={profile} />
            <NotificationsCard profile={profile} />
            <SecurityCard profile={profile} />
            <NotificationList compact />
          </div>
        </div>
      )}
    </main>
  )
}
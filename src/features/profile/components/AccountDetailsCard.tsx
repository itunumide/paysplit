import { Copy } from 'lucide-react'
import type { Profile } from '../types'
import { copyText } from './clipboard'

export function AccountDetailsCard({ profile }: { profile: Profile }) {
  const a = profile.account
  return (
    <section>
      <h2 className="mb-2.5 px-2 text-[15px] font-medium text-slate-700">Account Details</h2>
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        {a ? (
          <>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs text-slate-500">Account number:</p>
                <p className="mt-1 text-3xl font-semibold tracking-wide text-slate-900">{a.accountNumber}</p>
              </div>
              <button aria-label="Copy account number" onClick={() => copyText(a.accountNumber, 'Account number')} className="rounded p-1.5 hover:bg-slate-100"><Copy className="size-4" /></button>
            </div>
            <p className="mt-4 text-xs text-slate-500">Account name:</p>
            <p className="text-[13px] font-semibold">{a.accountName}</p>
            {a.bankName && (<><p className="mt-3 text-xs text-slate-500">Bank name:</p><p className="text-[13px] font-semibold">{a.bankName} / PaySplit</p></>)}
          </>
        ) : (
          <div className="py-3 text-sm text-slate-600">
            <b className="block text-slate-900">No salary account yet</b>
            {profile.kycApproved ? 'Your account is being set up. Check back shortly.' : 'Finish identity verification to get your salary account.'}
          </div>
        )}
      </div>
    </section>
  )
}
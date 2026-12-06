import { Popover } from '@base-ui/react/popover'
import { Copy, X } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useProfile } from '../../profile/hooks'
import { copyText } from '../../profile/components/clipboard'
import { useMe } from '../hooks'
import { Avatar } from './Avatar'
import { SignOutDialog } from './SignOutDialog'

export function UserMenu() {
  const [open, setOpen] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const navigate = useNavigate()
  const me = useMe()
  const profile = useProfile()
  const p = profile.data
  const account = p?.account
  const fullName = [me.data?.firstName, me.data?.lastName].filter(Boolean).join(' ')

  const viewProfile = () => {
    setOpen(false)
    navigate('/app/profile')
  }
  const logOut = () => {
    setOpen(false)
    setConfirmOpen(true)
  }

  return (
    <>
      <Popover.Root open={open} onOpenChange={setOpen}>
        <Popover.Trigger aria-label="Account" className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs hover:bg-slate-50">
          <Avatar me={me.data} />
          {me.data?.firstName || <span className="inline-block h-3 w-8 animate-pulse rounded bg-slate-100" />}
        </Popover.Trigger>

        <Popover.Portal>
          <Popover.Positioner sideOffset={8} align="end" className="z-50">
            <Popover.Popup className="w-75 max-w-[calc(100vw-2rem)] rounded-2xl border border-slate-200 bg-white shadow-xl outline-none">
              <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-3.5">
                <Avatar me={me.data} size="size-9" />
                <div className="min-w-0 flex-1">
                  <Popover.Title className="truncate text-sm font-medium text-slate-900">{fullName || 'Your account'}</Popover.Title>
                  {p?.tier && <p className="text-[11px] text-slate-500">{p.tier}</p>}
                </div>
                <Popover.Close aria-label="Close" className="rounded-md p-1 text-slate-500 hover:bg-slate-100"><X className="size-4" /></Popover.Close>
              </div>

              <div className="px-4 py-4">
                {profile.isLoading && (
                  <div className="space-y-3" aria-label="Loading account details">
                    <div className="h-3 w-24 animate-pulse rounded bg-slate-100" />
                    <div className="h-7 w-44 animate-pulse rounded bg-slate-100" />
                    <div className="h-3 w-32 animate-pulse rounded bg-slate-100" />
                  </div>
                )}

                {profile.isError && (
                  <p className="text-xs text-slate-500">
                    Couldn't load your account details.{' '}
                    <button className="text-[#2fa3f7] underline" onClick={() => profile.refetch()}>Try again</button>
                  </p>
                )}

                {p && account && (
                  <dl>
                    <div className="flex items-start justify-between">
                      <div>
                        <dt className="text-[11px] text-slate-500">Account Number:</dt>
                        <dd className="mt-0.5 text-2xl font-medium tracking-wide text-slate-900">{account.accountNumber}</dd>
                      </div>
                      <button
                        onClick={() => copyText(account.accountNumber, 'Account number')}
                        aria-label="Copy account number" className="rounded-md p-1.5 text-green-600 hover:bg-green-50"
                      ><Copy className="size-4.5" /></button>
                    </div>
                    <dt className="mt-3 text-[11px] text-slate-500">Account Name:</dt>
                    <dd className="text-[13px] font-medium text-slate-900">{account.accountName || fullName}</dd>
                    <dt className="mt-3 text-[11px] text-slate-500">Bank Name:</dt>
                    <dd className="text-[13px] font-medium text-slate-900">{account.bankName ? `${account.bankName} / PaySplit` : 'PaySplit'}</dd>
                  </dl>
                )}

                {p && !account && (
                  <div className="text-xs text-slate-600">
                    <b className="mb-0.5 block text-[13px] text-slate-900">No salary account yet</b>
                    {p.kycApproved ? 'Your account is being set up. Check back shortly.' : 'Finish identity verification to get your salary account.'}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3 border-t border-slate-100 px-4 py-4">
                <button onClick={logOut} className="rounded-lg border border-slate-200 bg-white py-3 text-sm hover:bg-slate-50">Log Out</button>
                <button onClick={viewProfile} className="rounded-lg bg-[#2fa3f7] py-3 text-sm font-medium text-white hover:bg-[#1d8de0]">View Profile</button>
              </div>
            </Popover.Popup>
          </Popover.Positioner>
        </Popover.Portal>
      </Popover.Root>

      <SignOutDialog open={confirmOpen} onOpenChange={setConfirmOpen} />
    </>
  )
}
import { Dialog } from '@base-ui/react/dialog'
import { useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { clearToken } from '../api'
import { useLogout } from '../hooks'
import { useAuthStore } from '@/store/auth.store'

export function SignOutDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const navigate = useNavigate()
  const qc = useQueryClient()
  const logout = useLogout()
  const authLogout = useAuthStore((s) => s.logout)

  const confirm = async () => {
    try {
      await logout.mutateAsync()
    } catch {
      toast.error('Couldn\'t reach the server, but you\'ve been signed out here.')
    }
    clearToken()
    authLogout()
    qc.clear()
    onOpenChange(false)
    navigate('/', { replace: true })
  }

  return (
    <Dialog.Root open={open} onOpenChange={(o) => !logout.isPending && onOpenChange(o)}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-[2px] transition-opacity data-[ending-style]:opacity-0 data-[starting-style]:opacity-0" />
        <Dialog.Popup className="fixed right-4 top-16 z-50 w-[calc(100%-2rem)] max-w-88 rounded-2xl bg-white shadow-xl outline-none transition-all data-[ending-style]:scale-95 data-[ending-style]:opacity-0 data-[starting-style]:scale-95 data-[starting-style]:opacity-0">
          <div className="px-5 pb-4 pt-5">
            <Dialog.Title className="text-[15px] font-medium text-slate-900">Sign out of Paysplit?</Dialog.Title>
            <Dialog.Description className="mt-1.5 text-xs leading-relaxed text-slate-500">
              If you sign out, you'll need to sign in again to access your account.
            </Dialog.Description>
          </div>
          <div className="grid grid-cols-2 gap-3 border-t border-slate-100 px-5 py-4">
            <button
              type="button" onClick={() => onOpenChange(false)} disabled={logout.isPending}
              className="rounded-lg border border-slate-200 bg-white py-3 text-sm hover:bg-slate-50 disabled:opacity-60"
            >Cancel</button>
            <button
              type="button" onClick={confirm} disabled={logout.isPending}
              className="rounded-lg bg-[#2fa3f7] py-3 text-sm font-medium text-white hover:bg-[#1d8de0] disabled:opacity-60"
            >{logout.isPending ? 'Signing out...' : 'Sign out'}</button>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
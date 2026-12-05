import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { getErrorMessage } from '@/lib/errors'
import { useAuthStore } from '@/store/auth.store'
import { Modal, MODAL_TITLE_ID } from '@/components/shared/Modal'
import { useChangePassword } from '../hooks'
import { passwordSchema, type PasswordValues } from '../schemas'
import { Field, inputCls, primaryBtn } from './ui'

export function ChangePasswordDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  return (
    <Modal open={open} onClose={() => onOpenChange(false)} size="sm">
      {/* Mounted only while open, so the form starts fresh each time. */}
      <ChangePasswordForm onDone={() => onOpenChange(false)} />
    </Modal>
  )
}

function ChangePasswordForm({ onDone }: { onDone: () => void }) {
  const [serverError, setServerError] = useState('')
  const change = useChangePassword()
  const { register, handleSubmit, formState: { errors } } = useForm<PasswordValues>({
    resolver: zodResolver(passwordSchema), defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
  })

  const onSubmit = handleSubmit(async (v) => {
    setServerError('')
    try {
      const token = await change.mutateAsync(v)
      if (token) useAuthStore.getState().setToken(token) // other devices are signed out; this one gets a fresh token
      toast.success('Password changed')
      onDone()
    } catch (e) { setServerError(getErrorMessage(e)) }
  })

  return (
    <>
      <div className="px-6 pb-1 pt-7 text-center">
        <h2 id={MODAL_TITLE_ID} className="text-lg font-semibold text-slate-900">Change password</h2>
        <p className="mt-1.5 text-xs text-slate-500">You’ll be signed out on your other devices.</p>
      </div>
      <form onSubmit={onSubmit} noValidate className="space-y-4 px-6 pb-6 pt-4">
        {serverError && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-700">{serverError}</p>}
        <Field label="Current password" htmlFor="cur" error={errors.currentPassword?.message}>
          <input id="cur" type="password" autoComplete="current-password" className={inputCls} {...register('currentPassword')} />
        </Field>
        <Field label="New password" htmlFor="new" error={errors.newPassword?.message} hint="8+ characters with upper and lower case, a number and a special character.">
          <input id="new" type="password" autoComplete="new-password" className={inputCls} {...register('newPassword')} />
        </Field>
        <Field label="Confirm new password" htmlFor="conf" error={errors.confirmPassword?.message}>
          <input id="conf" type="password" autoComplete="new-password" className={inputCls} {...register('confirmPassword')} />
        </Field>
        <button type="submit" disabled={change.isPending} className={`${primaryBtn} w-full py-3.5`}>{change.isPending ? 'Saving…' : 'Change password'}</button>
        <button type="button" onClick={onDone} className="w-full rounded-lg border border-slate-200 py-3 text-sm hover:bg-slate-50">Cancel</button>
      </form>
    </>
  )
}
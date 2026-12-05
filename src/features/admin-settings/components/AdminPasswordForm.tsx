import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { errorMessage } from '@/lib/api'
import { Field, inputCls, outlineBtn, Section } from '../../profile/components/ui'
import { passwordSchema, type PasswordValues } from '../../profile/schemas'
import type { AdminProfile } from '../api'
import { useChangeAdminPassword } from '../hooks'

export function AdminPasswordForm({ profile }: { profile: AdminProfile }) {
  const [serverError, setServerError] = useState('')
  const change = useChangeAdminPassword()
  const { register, handleSubmit, reset, formState: { errors } } = useForm<PasswordValues>({
    resolver: zodResolver(passwordSchema), defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
  })
  const updated = profile.passwordUpdatedAt ? new Date(profile.passwordUpdatedAt).toLocaleDateString('en-GB').replaceAll('/', '.') : null

  const onSubmit = handleSubmit(async (v) => {
    setServerError('')
    try {
      await change.mutateAsync(v)
      toast.success('Password changed')
      reset()
    } catch (e) { setServerError(errorMessage(e)) }
  })

  return (
    <Section title="Security">
      <form onSubmit={onSubmit} noValidate>
        <p className="text-sm font-medium text-slate-900">Password</p>
        {updated && <p className="mb-3 text-xs text-slate-500">Last updated {updated}</p>}
        {serverError && <p role="alert" className="my-3 rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-700">{serverError}</p>}

        <div className="mt-3 space-y-4">
          <Field label="Current Password" htmlFor="a-cur" error={errors.currentPassword?.message}>
            <input id="a-cur" type="password" autoComplete="current-password" placeholder="Enter current password" className={inputCls} {...register('currentPassword')} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="New Password" htmlFor="a-new" error={errors.newPassword?.message} hint="8+ characters with upper and lower case, a number and a special character.">
              <input id="a-new" type="password" autoComplete="new-password" placeholder="Enter new password" className={inputCls} {...register('newPassword')} />
            </Field>
            <Field label="Confirm New Password" htmlFor="a-conf" error={errors.confirmPassword?.message}>
              <input id="a-conf" type="password" autoComplete="new-password" placeholder="Re-enter new password" className={inputCls} {...register('confirmPassword')} />
            </Field>
          </div>
        </div>

        <button type="submit" disabled={change.isPending} className={`${outlineBtn} mt-4`}>
          {change.isPending ? 'Saving…' : 'Change password'}
        </button>
      </form>
    </Section>
  )
}

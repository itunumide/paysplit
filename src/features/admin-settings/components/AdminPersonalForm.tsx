import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { errorMessage } from '@/lib/api'
import { Field, inputCls, SaveBar, Section } from '../../profile/components/ui'
import { DIAL_CODES, joinPhone, personalSchema, splitPhone, type PersonalValues } from '../../profile/schemas'
import type { AdminProfile } from '../api'
import { useUpdateAdminProfile } from '../hooks'

const toValues = (p: AdminProfile): PersonalValues => ({ firstName: p.firstName, lastName: p.lastName, ...splitPhone(p.phoneNumber) })

export function AdminPersonalForm({ profile }: { profile: AdminProfile }) {
  const [serverError, setServerError] = useState('')
  const update = useUpdateAdminProfile()
  const { register, handleSubmit, reset, formState: { errors, isDirty } } = useForm<PersonalValues>({
    resolver: zodResolver(personalSchema), defaultValues: toValues(profile),
  })
  useEffect(() => reset(toValues(profile)), [profile, reset])

  const onSubmit = handleSubmit(async (v) => {
    setServerError('')
    try {
      await update.mutateAsync({ firstName: v.firstName.trim(), lastName: v.lastName.trim(), phoneNumber: joinPhone(v.dialCode, v.phone) })
      toast.success('Personal details updated')
    } catch (e) { setServerError(errorMessage(e)) }
  })

  return (
    <Section title="Personal details">
      <form onSubmit={onSubmit} noValidate>
        {serverError && <p role="alert" className="mb-3 rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-700">{serverError}</p>}
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="First name" htmlFor="a-first" error={errors.firstName?.message}>
            <input id="a-first" className={inputCls} autoComplete="given-name" {...register('firstName')} />
          </Field>
          <Field label="Last name" htmlFor="a-last" error={errors.lastName?.message}>
            <input id="a-last" className={inputCls} autoComplete="family-name" {...register('lastName')} />
          </Field>
          <Field label="Email address" htmlFor="a-email" hint="Email can’t be changed here.">
            <input id="a-email" className={inputCls} value={profile.email} disabled readOnly />
          </Field>
          <Field label="Phone number" htmlFor="a-phone" error={errors.phone?.message}>
            <div className="flex gap-2">
              <select aria-label="Country code" className={`${inputCls} w-24`} {...register('dialCode')}>
                {DIAL_CODES.map((c) => <option key={c}>{c}</option>)}
              </select>
              <input id="a-phone" inputMode="tel" autoComplete="tel-national" placeholder="803 123 4567" className={inputCls} {...register('phone')} />
            </div>
          </Field>
        </div>
        <SaveBar visible={isDirty} pending={update.isPending} onReset={() => reset(toValues(profile))} />
      </form>
    </Section>
  )
}

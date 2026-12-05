import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { getErrorMessage } from '@/lib/errors'
import { useUpdatePersonal } from '../hooks'
import { DIAL_CODES, joinPhone, personalSchema, splitPhone, type PersonalValues } from '../schemas'
import type { Profile } from '../types'
import { Field, inputCls, SaveBar, Section } from './ui'

const toValues = (p: Profile): PersonalValues => ({ firstName: p.firstName, lastName: p.lastName, ...splitPhone(p.phoneNumber) })

export function PersonalDetailsForm({ profile }: { profile: Profile }) {
  const [serverError, setServerError] = useState('')
  const update = useUpdatePersonal()
  const locked = profile.kycApproved // names can't change after KYC approval
  const { register, handleSubmit, reset, formState: { errors, isDirty } } = useForm<PersonalValues>({
    resolver: zodResolver(personalSchema), defaultValues: toValues(profile),
  })
  useEffect(() => reset(toValues(profile)), [profile, reset])

  const onSubmit = handleSubmit(async (v) => {
    setServerError('')
    try {
      await update.mutateAsync({
        ...(locked ? {} : { firstName: v.firstName.trim(), lastName: v.lastName.trim() }),
        phoneNumber: joinPhone(v.dialCode, v.phone),
      })
      toast.success('Personal details updated')
    } catch (e) { setServerError(getErrorMessage(e)) }
  })

  return (
    <Section title="Personal details">
      <form onSubmit={onSubmit} noValidate>
        {serverError && <p role="alert" className="mb-3 rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-700">{serverError}</p>}
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="First name" htmlFor="firstName" error={errors.firstName?.message} hint={locked ? 'Locked after identity verification.' : undefined}>
            <input id="firstName" className={inputCls} disabled={locked} {...register('firstName')} />
          </Field>
          <Field label="Last name" htmlFor="lastName" error={errors.lastName?.message}>
            <input id="lastName" className={inputCls} disabled={locked} {...register('lastName')} />
          </Field>
          <Field label="Email address" htmlFor="email" hint="Email can’t be changed here.">
            <input id="email" className={inputCls} value={profile.email} disabled readOnly />
          </Field>
          <Field label="Phone number" htmlFor="phone" error={errors.phone?.message}>
            <div className="flex gap-2">
              <select aria-label="Country code" className={`${inputCls} w-24`} {...register('dialCode')}>
                {DIAL_CODES.map((c) => <option key={c}>{c}</option>)}
              </select>
              <input id="phone" inputMode="tel" placeholder="803 123 4567" className={inputCls} {...register('phone')} />
            </div>
          </Field>
        </div>
        <SaveBar visible={isDirty} pending={update.isPending} onReset={() => reset(toValues(profile))} />
      </form>
    </Section>
  )
}
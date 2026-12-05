import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { getErrorMessage } from '@/lib/errors'
import { parseAmount, toKobo, toNaira } from '@/lib/format'
import { useSaveIncome } from '../hooks'
import { incomeSchema, ordinal, type IncomeValues } from '../schemas'
import type { Profile } from '../types'
import { Field, inputCls, SaveBar, Section } from './ui'

const toValues = (p: Profile): IncomeValues => ({
  employerName: p.income?.employerName ?? '',
  monthlyAmount: p.income ? String(toNaira(p.income.monthlyAmount)) : '',
  paydayDay: String(p.income?.paydayDay ?? 28),
})

export function IncomeForm({ profile }: { profile: Profile }) {
  const [serverError, setServerError] = useState('')
  const save = useSaveIncome()
  const { register, handleSubmit, reset, formState: { errors, isDirty } } = useForm<IncomeValues>({
    resolver: zodResolver(incomeSchema), defaultValues: toValues(profile),
  })
  useEffect(() => reset(toValues(profile)), [profile, reset])

  const onSubmit = handleSubmit(async (v) => {
    setServerError('')
    try {
      await save.mutateAsync({
        employerName: v.employerName.trim(),
        monthlyAmount: toKobo(parseAmount(v.monthlyAmount)),
        paydayDay: Number(v.paydayDay),
      })
      toast.success('Salary details updated')
    } catch (e) { setServerError(getErrorMessage(e)) }
  })

  return (
    <Section title="Salary Income Source">
      <form onSubmit={onSubmit} noValidate>
        {serverError && <p role="alert" className="mb-3 rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-700">{serverError}</p>}
        <Field label="Employer" htmlFor="employer" error={errors.employerName?.message}>
          <input id="employer" className={inputCls} placeholder="e.g Talent Nation" maxLength={120} {...register('employerName')} />
        </Field>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label="Monthly salary amount" htmlFor="salary" error={errors.monthlyAmount?.message}>
            <div className="flex gap-2">
              <span className={`${inputCls} flex w-24 items-center`}>NGN</span>
              <input id="salary" inputMode="decimal" placeholder="₦850,000" className={inputCls} {...register('monthlyAmount')} />
            </div>
          </Field>
          <Field label="Expected payday day of month" htmlFor="payday" hint="On 31, short months use their last day.">
            <select id="payday" className={inputCls} {...register('paydayDay')}>
              {Array.from({ length: 31 }, (_, i) => <option key={i + 1} value={i + 1}>{ordinal(i + 1)}</option>)}
            </select>
          </Field>
        </div>
        <SaveBar visible={isDirty} pending={save.isPending} onReset={() => reset(toValues(profile))} />
      </form>
    </Section>
  )
}
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { getErrorMessage } from '@/lib/errors'
import { parseAmount, toKobo, toNaira } from '@/lib/format'
import { Field } from '@/components/shared/FormField'
import { SelectField } from '@/components/shared/SelectField'
import { ErrorBanner } from '@/features/onboarding/KycLayout'
import { useIncome, useSaveIncome } from '../hooks'
import { incomeSchema, ordinal, type IncomeValues } from '../schemas'
import { StepFooter, StepTitle } from './StepChrome'

export function IncomeStep({ onNext }: { onNext: () => void }) {
  const [serverError, setServerError] = useState('')
  const income = useIncome()
  const save = useSaveIncome()
  const { register, handleSubmit, reset, formState: { errors } } = useForm<IncomeValues>({
    resolver: zodResolver(incomeSchema), defaultValues: { employerName: '', monthlyAmount: '', paydayDay: '28' },
  })

  useEffect(() => {
    if (income.data) reset({ employerName: income.data.employerName, monthlyAmount: String(toNaira(income.data.monthlyAmount)), paydayDay: String(income.data.paydayDay) })
  }, [income.data, reset])

  const onSubmit = handleSubmit(async (v) => {
    setServerError('')
    try {
      await save.mutateAsync({ employerName: v.employerName.trim(), monthlyAmount: toKobo(parseAmount(v.monthlyAmount)), paydayDay: Number(v.paydayDay) })
      onNext()
    } catch (e) { setServerError(getErrorMessage(e)) }
  })

  return (
    <form onSubmit={onSubmit} noValidate>
      <StepTitle>Salary Income Source</StepTitle>
      <ErrorBanner message={serverError} />
      <div className="space-y-4">
        <Field label="Employer" placeholder="e.g Talent Nation" maxLength={120} error={errors.employerName?.message} {...register('employerName')} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Monthly Salary Amount" inputMode="decimal" placeholder="₦850,000" error={errors.monthlyAmount?.message} {...register('monthlyAmount')} />
          <div>
            <SelectField label="Expected Payday Day of Month" {...register('paydayDay')}>
              {Array.from({ length: 31 }, (_, i) => <option key={i + 1} value={i + 1}>{ordinal(i + 1)}</option>)}
            </SelectField>
            <p className="mt-1 text-xs text-slate-500">On 31, short months use their last day.</p>
          </div>
        </div>
      </div>
      <StepFooter secondary="Skip" onSecondary={onNext} primary="Next" pending={save.isPending} />
    </form>
  )
}
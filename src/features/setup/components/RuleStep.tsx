import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { getErrorMessage } from '@/lib/errors'
import { formatNaira, parseAmount, toKobo } from '@/lib/format'
import { Field, inputClass } from '@/components/shared/FormField'
import { SelectField } from '@/components/shared/SelectField'
import { ModalButton } from '@/components/shared/Modal'
import { ErrorBanner } from '@/features/onboarding/KycLayout'
import { useBeneficiaryOptions, useCreateRule, useWalletOptions } from '../hooks'
import { ruleSchema, type RuleValues } from '../schemas'
import { StepTitle } from './StepChrome'

export function RuleStep({ onBack, onComplete }: { onBack: () => void; onComplete: () => void }) {
  const [serverError, setServerError] = useState('')
  const wallets = useWalletOptions()
  const beneficiaries = useBeneficiaryOptions()
  const create = useCreateRule()
  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<RuleValues>({
    resolver: zodResolver(ruleSchema),
    defaultValues: { name: '', priority: '10', destinationType: 'wallet', destinationId: '', method: 'fixed', value: '' },
  })
  const type = watch('destinationType')
  const method = watch('method')
  const loading = type === 'wallet' ? wallets.isLoading : beneficiaries.isLoading
  const options = type === 'wallet'
    ? (wallets.data ?? []).map((w) => ({ id: w.id, label: `${w.label} (current bal: ${formatNaira(w.balance)})` }))
    : beneficiaries.data ?? []

  const onSubmit = handleSubmit(async (v) => {
    setServerError('')
    const n = parseAmount(v.value)
    try {
      await create.mutateAsync({
        name: v.name.trim(), priority: Number(v.priority), destinationType: v.destinationType, method: v.method, status: 'active',
        value: v.method === 'fixed' ? toKobo(n) : n,
        ...(v.destinationType === 'wallet' ? { walletId: v.destinationId } : { beneficiaryId: v.destinationId }),
      })
      onComplete()
    } catch (e) { setServerError(getErrorMessage(e)) }
  })

  return (
    <form onSubmit={onSubmit} noValidate>
      <StepTitle>Create First Split Rule</StepTitle>
      <ErrorBanner message={serverError} />
      <div className="space-y-4">
        <div className="grid grid-cols-[1fr_190px] gap-4">
          <Field label="Rule Name *" placeholder="e.g Payment for gbese" maxLength={80} error={errors.name?.message} {...register('name')} />
          <div>
            <SelectField label="Priority" {...register('priority')}>
              {Array.from({ length: 100 }, (_, i) => <option key={i + 1}>{i + 1}</option>)}
            </SelectField>
            <p className="mt-1 text-xs text-slate-500">1 runs first</p>
          </div>
        </div>

        <fieldset>
          <legend className="mb-1.5 text-xs font-medium text-slate-700">Destination Type *</legend>
          <div className="grid grid-cols-2 gap-3">
            {([['wallet', 'Move to Wallet', 'Internal budget, savings account'], ['beneficiary', 'Send to Beneficiary', 'External bank payout']] as const).map(([val, title, sub]) => (
              <label key={val} className="relative flex cursor-pointer flex-col rounded-lg border border-slate-200 p-3 pr-9 has-checked:border-slate-900">
                <span className="text-[13px] font-semibold">{title}</span>
                <span className="text-[11px] text-slate-500">{sub}</span>
                <input type="radio" value={val} className="absolute right-3 top-1/2 -translate-y-1/2 accent-slate-900"
                  {...register('destinationType', { onChange: () => setValue('destinationId', '') })} />
              </label>
            ))}
          </div>
        </fieldset>

        <div>
          <SelectField label={type === 'wallet' ? 'Select Wallet *' : 'Select Beneficiary *'} disabled={loading} error={errors.destinationId?.message} {...register('destinationId')}>
            <option value="">{loading ? 'Loading…' : 'Choose a destination'}</option>
            {options.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
          </SelectField>
          {!loading && options.length === 0 && (
            <p className="mt-1 text-xs text-slate-500">{type === 'wallet' ? 'No wallets yet. Go back and create one.' : 'No beneficiaries yet. Go back and add one, or send to a wallet.'}</p>
          )}
        </div>

        <div>
          <span className="mb-1.5 block text-xs font-medium text-slate-700">Allocation Method &amp; Value *</span>
          <div className="mb-2 inline-flex rounded-lg bg-slate-100 p-0.5">
            {([['fixed', 'Fix Amount (₦)'], ['percentage', 'Percentage (%)']] as const).map(([m, label]) => (
              <button key={m} type="button" aria-pressed={method === m} onClick={() => setValue('method', m, { shouldValidate: !!watch('value') })}
                className={`rounded-md px-3 py-1.5 text-xs ${method === m ? 'bg-white font-semibold shadow-sm' : 'text-slate-500'}`}>{label}</button>
            ))}
          </div>
          <input aria-label="Allocation value" inputMode="decimal" className={inputClass}
            placeholder={method === 'fixed' ? 'e.g ₦30,000' : 'e.g 20 (% of salary)'} {...register('value')} />
          {errors.value && <p className="mt-1 text-xs text-red-600">{errors.value.message}</p>}
        </div>
      </div>
      <div className="mt-6 border-t border-slate-100 pt-5">
        <ModalButton type="submit" loading={create.isPending} className="w-full">Complete Setup &amp; Launch Dashboard</ModalButton>
        <ModalButton variant="outline" type="button" onClick={onBack} disabled={create.isPending} className="mt-2.5 w-full">Go Back</ModalButton>
      </div>
    </form>
  )
}
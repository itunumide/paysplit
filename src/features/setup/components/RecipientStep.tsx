import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Check } from 'lucide-react'
import { getErrorMessage } from '@/lib/errors'
import { Field } from '@/components/shared/FormField'
import { SelectField } from '@/components/shared/SelectField'
import { ErrorBanner } from '@/features/onboarding/KycLayout'
import { useBanks, useCategories, useCreateBeneficiary, useResolveAccount } from '../hooks'
import { recipientSchema, type RecipientValues } from '../schemas'
import { StepFooter, StepTitle } from './StepChrome'

interface Props {
  /** bank + account of a beneficiary already saved in this session */
  saved: string | null
  onSaved: (key: string) => void
  onNext: () => void
  onBack: () => void
}

export function RecipientStep({ saved, onSaved, onNext, onBack }: Props) {
  const [serverError, setServerError] = useState('')
  const [lookupError, setLookupError] = useState('')
  const [accountName, setAccountName] = useState('')
  const banks = useBanks()
  const categories = useCategories()
  const resolve = useResolveAccount()
  const create = useCreateBeneficiary()
  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<RecipientValues>({
    resolver: zodResolver(recipientSchema), defaultValues: { bankCode: '', accountNumber: '', categoryId: '', narration: '' },
  })

  useEffect(() => {
    const cats = categories.data
    if (cats?.length && !watch('categoryId')) setValue('categoryId', (cats.find((c) => c.slug === 'family') ?? cats[0]).id)
  }, [categories.data, setValue, watch])

  // Look the account name up as soon as the 10th digit is typed.
  const bankCode = watch('bankCode')
  const accountNumber = watch('accountNumber')
  useEffect(() => {
    setAccountName(''); setLookupError('')
    if (bankCode && /^\d{10}$/.test(accountNumber)) {
      resolve.mutate({ bankCode, accountNumber }, { onSuccess: setAccountName, onError: (e) => setLookupError(getErrorMessage(e)) })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bankCode, accountNumber])

  const onSubmit = handleSubmit(async (v) => {
    setServerError('')
    const key = `${v.bankCode}:${v.accountNumber}`
    if (key === saved) return onNext()
    if (!accountName) return setServerError('Confirm the account name before continuing.')
    try {
      await create.mutateAsync({ bankCode: v.bankCode, accountNumber: v.accountNumber, categoryId: v.categoryId, narration: v.narration.trim() || undefined })
      onSaved(key)
      onNext()
    } catch (e) { setServerError(getErrorMessage(e)) }
  })

  return (
    <form onSubmit={onSubmit} noValidate>
      <StepTitle>Add First Recipient</StepTitle>
      <ErrorBanner message={serverError} />
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField label="Bank Name *" disabled={banks.isLoading} error={errors.bankCode?.message} {...register('bankCode')}>
          <option value="">{banks.isLoading ? 'Loading banks…' : 'Select bank'}</option>
          {banks.data?.map((b) => <option key={b.code} value={b.code}>{b.name}</option>)}
        </SelectField>
        <div>
          <Field label="Account Number *" inputMode="numeric" maxLength={10} placeholder="e.g 0123456789"
            error={errors.accountNumber?.message ?? (lookupError || undefined)} {...register('accountNumber')} />
          {resolve.isPending && <p className="mt-1 text-xs text-slate-500">Checking account…</p>}
          {accountName && <p className="mt-1 flex items-center gap-1 text-xs font-medium text-green-700">{accountName} <Check className="size-3.5" /></p>}
        </div>
        <SelectField label="Category" disabled={categories.isLoading} error={errors.categoryId?.message} {...register('categoryId')}>
          {categories.data?.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
        </SelectField>
        <Field label="Narration (optional)" placeholder="e.g Monthly support" maxLength={100} error={errors.narration?.message} {...register('narration')} />
      </div>
      <button type="button" onClick={onNext} className="mt-3 text-xs text-[#2fa3f7] hover:underline">Skip for now. I’ll add a recipient later</button>
      <StepFooter secondary="Go Back" onSecondary={onBack} primary="Next" pending={create.isPending} />
    </form>
  )
}
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { getErrorMessage } from '@/lib/errors'
import { parseAmount, toKobo } from '@/lib/format'
import { Field, inputClass } from '@/components/shared/FormField'
import { SelectField } from '@/components/shared/SelectField'
import { ErrorBanner } from '@/features/onboarding/KycLayout'
import { useAccentColors, useCategories, useSaveWallet } from '../hooks'
import { walletSchema, type WalletValues } from '../schemas'
import { StepFooter, StepTitle } from './StepChrome'

const ACCENT_HEX: Record<string, string> = {
  green: '#1fb33a', orange: '#f97316', purple: '#8b5cf6', blue: '#2fa3f7', red: '#ef4444', yellow: '#eab308', teal: '#14b8a6', pink: '#ec4899',
}
const HEX_TO_NAME: Record<string, string> = Object.fromEntries(Object.entries(ACCENT_HEX).map(([k, v]) => [v.toLowerCase(), k]))
const FALLBACK_COLORS = ['green', 'pink', 'red']
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
const isHex = (s: string) => s.startsWith('#')
const toName = (color: string) => isHex(color) ? HEX_TO_NAME[color.toLowerCase()] ?? 'green' : color

interface Props { walletId: string | null; onSaved: (id: string) => void; onBack: () => void }

export function WalletStep({ walletId, onSaved, onBack }: Props) {
  const [serverError, setServerError] = useState('')
  const categories = useCategories()
  const colors = useAccentColors()
  const save = useSaveWallet()
  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<WalletValues>({
    resolver: zodResolver(walletSchema),
    defaultValues: { name: '', categoryId: '', accentColor: 'green', noTarget: false, targetAmount: '' },
  })

  // Default the category to "Emergency", as in the design.
  useEffect(() => {
    const cats = categories.data
    if (cats?.length && !watch('categoryId')) setValue('categoryId', (cats.find((c) => c.slug === 'emergency') ?? cats[0]).id)
  }, [categories.data, setValue, watch])

  const noTarget = watch('noTarget')
  const accent = watch('accentColor')
  const rawColors = colors.data?.length ? colors.data : FALLBACK_COLORS
  const colorList = rawColors
    .filter(Boolean)
    .map((c) => c.toLowerCase())

  const getLabel = (color: string) => isHex(color) ? color.toUpperCase() : cap(color)

  const onSubmit = handleSubmit(async (v) => {
    setServerError('')
    try {
      const id = await save.mutateAsync({
        id: walletId ?? undefined, // going Back then Next updates the wallet instead of creating a duplicate
        body: { name: v.name.trim(), categoryId: v.categoryId, accentColor: v.accentColor, targetAmount: v.noTarget ? null : toKobo(parseAmount(v.targetAmount)) },
      })
      onSaved(id)
    } catch (e) { setServerError(getErrorMessage(e)) }
  })

  return (
    <form onSubmit={onSubmit} noValidate>
      <StepTitle>Create First Wallet</StepTitle>
      <ErrorBanner message={serverError} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Wallet Name *" placeholder="e.g Children school fees" maxLength={60} error={errors.name?.message} {...register('name')} />
        <SelectField label="Select Category" disabled={categories.isLoading} error={errors.categoryId?.message} {...register('categoryId')}>
          {categories.isLoading && <option value="">Loading…</option>}
          {categories.data?.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
        </SelectField>
        <div>
          <Field label="Budget Target Amount (₦)" inputMode="decimal" placeholder="e.g ₦1,500,000" disabled={noTarget} error={errors.targetAmount?.message} {...register('targetAmount')} />
          <label className="mt-2 flex items-center gap-2 text-xs text-slate-700">
            <input type="checkbox" className="size-3.5 accent-[#2fa3f7]" {...register('noTarget', { onChange: (e) => e.target.checked && setValue('targetAmount', '') })} />
            No Targeted Amount
          </label>
        </div>
        <div>
          <label htmlFor="w-accent" className="mb-1.5 block text-xs font-medium text-slate-700">Accent Color</label>
          <div className="relative">
            <span aria-hidden className="pointer-events-none absolute left-3.5 top-1/2 size-5 -translate-y-1/2 rounded-full" style={{ background: ACCENT_HEX[accent] ?? '#94a3b8' }} />
            <select id="w-accent" className={`${inputClass} pl-11`} {...register('accentColor')}>
              {colorList.map((c) => <option key={c} value={toName(c)}>{getLabel(c)}</option>)}
            </select>
          </div>
        </div>
      </div>
      <StepFooter secondary="Go Back" onSecondary={onBack} primary="Next" pending={save.isPending} />
    </form>
  )
}
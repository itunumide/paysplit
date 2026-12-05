import { useEffect, useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { getErrorMessage } from '@/lib/errors'
import { formatNaira, toKobo, toNaira } from '@/lib/format'
import { useCreateRule, useUpdateRule, useAllRules, useBeneficiaries, useWallets } from '@/features/split-rules/hooks'
import { parseValue, ruleFormSchema, type RuleFormValues } from '../schema'
import type { RuleMethod, RulePayload, SplitRule } from '../types'
import { Modal, ModalHeader, ModalButton } from '@/components/shared/Modal'

interface Props { open: boolean; onOpenChange: (o: boolean) => void; rule: SplitRule | null }

const input = 'w-full rounded-lg border border-slate-200 bg-white px-3.5 py-3 text-sm outline-none focus:border-[#2fa3f7] focus:ring-2 focus:ring-[#2fa3f7]/25'
const emptyForm: RuleFormValues = { name: '', priority: '10', destinationType: 'wallet', destinationId: '', method: 'fixed', value: '' }

export function RuleFormDialog({ open, onOpenChange, rule }: Props) {
  const editing = !!rule
  const [serverError, setServerError] = useState('')
  const create = useCreateRule()
  const update = useUpdateRule()
  const wallets = useWallets()
  const beneficiaries = useBeneficiaries()
  const allRules = useAllRules()

  const { register, handleSubmit, reset, watch, setValue, formState: { errors } } = useForm<RuleFormValues>({
    resolver: zodResolver(ruleFormSchema),
    defaultValues: emptyForm,
  })

  useEffect(() => {
    if (!open) return
    setServerError('')
    reset(
      rule
        ? {
            name: rule.name, priority: String(rule.priority), destinationType: rule.destinationType, destinationId: rule.destinationId,
            method: rule.method, value: String(rule.method === 'fixed' ? toNaira(rule.value) : rule.value),
          }
        : emptyForm,
    )
  }, [open, rule, reset])

  const destinationType = watch('destinationType')
  const method = watch('method')
  const taken = useMemo(() => new Set((allRules.data ?? []).map((r: SplitRule) => r.destinationId)), [allRules.data])

  const options = (destinationType === 'wallet' ? wallets.data ?? [] : (beneficiaries.data ?? []).filter((b: { paused: boolean; id: string }) => !b.paused || b.id === rule?.destinationId))
    .map((d: { id: string; name: string; balance?: number; bankName?: string }) => ({
      id: d.id,
      label: 'balance' in d && d.balance !== undefined ? `${d.name} (current bal: ${formatNaira(d.balance)})` : `${d.name} (${d.bankName})`,
      disabled: taken.has(d.id) && d.id !== rule?.destinationId,
    }))
  const optionsLoading = destinationType === 'wallet' ? wallets.isLoading : beneficiaries.isLoading
  const pending = create.isPending || update.isPending

  const onSubmit = handleSubmit(async (v) => {
    setServerError('')
    const n = parseValue(v.value)
    const body: RulePayload = {
      name: v.name.trim(),
      priority: Number(v.priority),
      destinationType: v.destinationType,
      method: v.method,
      value: v.method === 'fixed' ? toKobo(n) : n,
      ...(v.destinationType === 'wallet' ? { walletId: v.destinationId } : { beneficiaryId: v.destinationId }),
    }
    try {
      if (rule) await update.mutateAsync({ id: rule.id, body: { ...body, status: rule.status } })
      else await create.mutateAsync({ ...body, status: 'active' })
      toast.success(rule ? 'Rule updated' : 'Rule activated')
      onOpenChange(false)
    } catch (e) {
      setServerError(getErrorMessage(e))
    }
  })

  const setMethod = (m: RuleMethod) => setValue('method', m, { shouldValidate: !!watch('value') })

  return (
    <Modal
      open={open}
      onClose={() => onOpenChange(false)}
    >
      <ModalHeader
        title={editing ? 'Edit Split Rule' : 'Create Split Rule'}
        subtitle="Configure automatic distribution of incoming funds according to your rules."
      />
      <form onSubmit={onSubmit} noValidate className="space-y-4 px-6 pb-6">
        {serverError && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-700">{serverError}</p>}

        <div className="grid grid-cols-2 gap-3.5">
          <div>
            <label htmlFor="rule-name" className="mb-1.5 block text-xs font-medium">Rule name *</label>
            <input id="rule-name" className={input} placeholder="e.g Payment for gbese" maxLength={80} {...register('name')} />
            {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>}
          </div>
          <div>
            <label htmlFor="rule-priority" className="mb-1.5 block text-xs font-medium">Priority</label>
            <select id="rule-priority" className={input} {...register('priority')}>
              {Array.from({ length: 100 }, (_, i) => <option key={i + 1}>{i + 1}</option>)}
            </select>
            <p className="mt-1 text-xs text-slate-500">1 runs first</p>
          </div>
        </div>

        <fieldset>
          <legend className="mb-1.5 text-xs font-medium">Destination type *</legend>
          <div className="grid grid-cols-2 gap-3">
            {([['wallet', 'Move to Wallet', 'Internal budget, savings account'], ['beneficiary', 'Send to Beneficiary', 'External bank payout']] as const).map(([val, title, sub]) => (
              <label key={val} className="relative flex cursor-pointer flex-col rounded-lg border border-slate-200 p-3 pr-8 has-checked:border-slate-900">
                <span className="text-[13px] font-semibold">{title}</span>
                <span className="text-[11px] text-slate-500">{sub}</span>
                <input
                  type="radio" value={val} className="absolute right-3 top-1/2 -translate-y-1/2 accent-slate-900"
                  {...register('destinationType', { onChange: () => setValue('destinationId', '') })}
                />
              </label>
            ))}
          </div>
        </fieldset>

        <div>
          <label htmlFor="rule-dest" className="mb-1.5 block text-xs font-medium">{destinationType === 'wallet' ? 'Select wallet *' : 'Select beneficiary *'}</label>
          <select id="rule-dest" className={input} disabled={optionsLoading} {...register('destinationId')}>
            <option value="">{optionsLoading ? 'Loading…' : 'Choose a destination'}</option>
            {options.map((o) => <option key={o.id} value={o.id} disabled={o.disabled}>{o.label}{o.disabled ? ' – already has a rule' : ''}</option>)}
          </select>
          {errors.destinationId && <p className="mt-1 text-xs text-red-600">{errors.destinationId.message}</p>}
          {!optionsLoading && options.length === 0 && (
            <p className="mt-1 text-xs text-slate-500">{destinationType === 'wallet' ? 'No wallets yet. Create a wallet first.' : 'No beneficiaries yet. Add one first.'}</p>
          )}
        </div>

        <div>
          <span className="mb-1.5 block text-xs font-medium">Allocation method &amp; value *</span>
          <div className="mb-2 inline-flex rounded-lg bg-slate-100 p-0.5">
            {([['fixed', 'Fix Amount (₦)'], ['percentage', 'Percentage (%)']] as const).map(([m, label]) => (
              <button
                key={m} type="button" aria-pressed={method === m} onClick={() => setMethod(m)}
                className={`rounded-md px-3 py-1.5 text-xs ${method === m ? 'bg-white font-semibold shadow-sm' : 'text-slate-500'}`}
              >{label}</button>
            ))}
          </div>
          <input
            className={input} inputMode="decimal" aria-label="Allocation value"
            placeholder={method === 'fixed' ? 'e.g ₦30,000' : 'e.g 20 (% of salary)'} {...register('value')}
          />
          {errors.value && <p className="mt-1 text-xs text-red-600">{errors.value.message}</p>}
        </div>

        <ModalButton variant="primary" type="submit" loading={pending} className="w-full">
          {pending ? 'Saving…' : editing ? 'Save changes' : 'Activate Split Rule'}
        </ModalButton>
        <ModalButton variant="outline" type="button" onClick={() => onOpenChange(false)} className="w-full">
          Cancel
        </ModalButton>
      </form>
    </Modal>
  )
}
import { z } from 'zod'
import { ordinal, parseAmount } from '@/lib/format'

export { ordinal }

export const incomeSchema = z.object({
  employerName: z.string().trim().min(1, 'Enter your employer’s name.').max(120),
  monthlyAmount: z.string().trim().min(1, 'Enter your monthly salary.').refine((v) => parseAmount(v) > 0, 'Enter an amount greater than zero.'),
  paydayDay: z.string(),
})
export type IncomeValues = z.infer<typeof incomeSchema>

export const walletSchema = z
  .object({
    name: z.string().trim().min(1, 'Give the wallet a name.').max(60, 'Keep the name under 60 characters.'),
    categoryId: z.string().min(1, 'Pick a category.'),
    accentColor: z.string().min(1),
    noTarget: z.boolean(),
    targetAmount: z.string(),
  })
  .superRefine((v, ctx) => {
    if (v.noTarget) return
    const n = parseAmount(v.targetAmount)
    if (!v.targetAmount.trim() || !(n > 0))
      ctx.addIssue({ code: 'custom', path: ['targetAmount'], message: 'Enter a target amount, or tick “No targeted amount”.' })
  })
export type WalletValues = z.infer<typeof walletSchema>

export const recipientSchema = z.object({
  bankCode: z.string().min(1, 'Pick a bank.'),
  accountNumber: z.string().regex(/^\d{10}$/, 'Enter the 10-digit account number.'),
  categoryId: z.string().min(1, 'Pick a category.'),
  narration: z.string().max(100, 'Keep the narration under 100 characters.'),
})
export type RecipientValues = z.infer<typeof recipientSchema>

export const ruleSchema = z
  .object({
    name: z.string().trim().min(1, 'Give the rule a name.').max(80),
    priority: z.string(),
    destinationType: z.enum(['wallet', 'beneficiary']),
    destinationId: z.string().min(1, 'Choose where the money goes.'),
    method: z.enum(['fixed', 'percentage']),
    value: z.string().trim().min(1, 'Enter a value.'),
  })
  .superRefine((v, ctx) => {
    const n = parseAmount(v.value)
    const bad = (message: string) => ctx.addIssue({ code: 'custom', path: ['value'], message })
    if (!Number.isFinite(n) || n <= 0) return bad('Enter a value greater than zero.')
    if (v.method === 'percentage' && (n > 100 || Math.round(n * 100) !== n * 100)) bad('Use a percentage up to 100 with at most 2 decimals.')
  })
export type RuleValues = z.infer<typeof ruleSchema>
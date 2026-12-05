import { z } from 'zod'

export const ruleFormSchema = z
  .object({
    name: z.string().trim().min(1, 'Give the rule a name.').max(80, 'Keep the name under 80 characters.'),
    priority: z.string(),
    destinationType: z.enum(['wallet', 'beneficiary']),
    destinationId: z.string().min(1, 'Choose where the money goes.'),
    method: z.enum(['fixed', 'percentage']),
    value: z.string().trim().min(1, 'Enter a value.'),
  })
  .superRefine((v, ctx) => {
    const n = Number(v.value.replace(/[₦,\s]/g, ''))
    const bad = (message: string) => ctx.addIssue({ code: 'custom', path: ['value'], message })
    if (!Number.isFinite(n) || n <= 0) return bad('Enter a value greater than zero.')
    if (v.method === 'percentage' && (n > 100 || Math.round(n * 100) !== n * 100))
      bad('Use a percentage up to 100 with at most 2 decimals.')
  })

export type RuleFormValues = z.infer<typeof ruleFormSchema>
export const parseValue = (s: string) => Number(s.replace(/[₦,\s]/g, ''))
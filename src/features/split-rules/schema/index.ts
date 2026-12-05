import { z } from 'zod'

export const ruleFormSchema = z.object({
  name: z.string().min(1, 'Rule name is required').max(80, 'Rule name too long'),
  priority: z.string().min(1, 'Priority is required').refine((v) => Number(v) >= 1 && Number(v) <= 100, 'Priority must be 1-100'),
  destinationType: z.enum(['wallet', 'beneficiary']),
  destinationId: z.string().min(1, 'Select a destination'),
  method: z.enum(['fixed', 'percentage']),
  value: z.string().min(1, 'Value is required').refine((v) => {
    const n = parseFloat(v)
    return !isNaN(n) && n > 0
  }, 'Enter a valid positive number'),
})

export type RuleFormValues = z.infer<typeof ruleFormSchema>

export function parseValue(value: string): number {
  return parseFloat(value)
}
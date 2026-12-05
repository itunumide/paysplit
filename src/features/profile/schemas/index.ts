import { z } from 'zod'
import { ordinal, parseAmount } from '@/lib/format'

export { ordinal }

export const DIAL_CODES = ['+234', '+1', '+44', '+233', '+254', '+27', '+20', '+91', '+971']

export function splitPhone(full: string): { dialCode: string; phone: string } {
  const value = (full ?? '').trim()
  const found = DIAL_CODES.find((d) => value.startsWith(d))
  if (found) return { dialCode: found, phone: value.slice(found.length).replace(/^0+/, '') }
  return { dialCode: DIAL_CODES[0], phone: value.replace(/^\+/, '').replace(/^0+/, '') }
}

export function joinPhone(dialCode: string, phone: string): string {
  const national = (phone ?? '').replace(/[\s-]/g, '').replace(/^0+/, '')
  return `${dialCode}${national}`
}

export const personalSchema = z.object({
  firstName: z.string().trim().min(1, 'Enter your first name.').max(80),
  lastName: z.string().trim().min(1, 'Enter your last name.').max(80),
  dialCode: z.string().min(1),
  phone: z.string().trim().regex(/^[\d\s-]{7,15}$/, 'Enter a valid phone number.'),
})
export type PersonalValues = z.infer<typeof personalSchema>

export const incomeSchema = z.object({
  employerName: z.string().trim().min(1, 'Enter your employer’s name.').max(120),
  monthlyAmount: z.string().trim().min(1, 'Enter your monthly salary.').refine((v) => parseAmount(v) > 0, 'Enter an amount greater than zero.'),
  paydayDay: z.string(),
})
export type IncomeValues = z.infer<typeof incomeSchema>

export const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Enter your current password.'),
    newPassword: z
      .string()
      .min(8, 'Use at least 8 characters.')
      .regex(/[a-z]/, 'Add a lowercase letter.')
      .regex(/[A-Z]/, 'Add an uppercase letter.')
      .regex(/\d/, 'Add a number.')
      .regex(/[^A-Za-z0-9]/, 'Add a special character.'),
    confirmPassword: z.string().min(1, 'Re-enter your new password.'),
  })
  .superRefine((v, ctx) => {
    if (v.newPassword !== v.confirmPassword)
      ctx.addIssue({ code: 'custom', path: ['confirmPassword'], message: 'Passwords don’t match.' })
  })
export type PasswordValues = z.infer<typeof passwordSchema>
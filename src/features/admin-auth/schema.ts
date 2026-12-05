import { z } from 'zod'

export const adminLoginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Enter your email.')
    .refine((v) => /^\S+@\S+\.\S+$/.test(v), 'Enter a valid email address.'),
  password: z.string().min(1, 'Enter your password.'),
  rememberMe: z.boolean(),
})

export type AdminLoginValues = z.infer<typeof adminLoginSchema>

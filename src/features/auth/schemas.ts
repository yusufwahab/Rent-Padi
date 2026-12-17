import { z } from 'zod'

export const passwordPairSchema = z
  .object({
    password: z.string().min(8, 'Must contain at least 8 characters'),
    confirm: z.string().min(1, 'Confirm your password'),
  })
  .refine((v) => v.password === v.confirm, { path: ['confirm'], message: 'Passwords do not match' })

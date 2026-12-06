import { z } from 'zod';

import { registerBodySchema } from '@advance-storage/shared/schemas/auth';

/**
 * The API's rules (from the shared schema) plus one browser-only check:
 * the repeated password. It's never sent to the API.
 */
export const registerFormSchema = registerBodySchema
  .extend({
    confirmPassword: z.string().min(1, 'Repeat your password'),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export type IRegisterFormValues = z.infer<typeof registerFormSchema>;

/** Fields that can receive an error from the API's `details`. */
export const REGISTER_API_FIELDS = ['code', 'username', 'password'] as const;

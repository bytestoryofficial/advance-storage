import {
  loginBodySchema,
  registerBodySchema,
  type ILoginBody,
  type IRegisterBody,
} from '@advance-storage/shared/schemas/auth';

// Shared with the web forms: one set of rules for both sides.
// Before, this file had its own copy, and the two drifted apart (password 12+ here, 8+ on the web).
export { loginBodySchema, registerBodySchema };
export type { ILoginBody, IRegisterBody };

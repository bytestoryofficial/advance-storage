import { z } from 'zod';

const LOGGER_ENUM = z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']);

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65_535).default(3001),
  DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
  LOG_LEVEL: LOGGER_ENUM.default('info'),
  REDIS_URL: z.url({ protocol: /^rediss?$/ }),
  CORS_ORIGIN: z
    .url({ protocol: /^https?$/ })
    .transform((value: string): string => new URL(value).origin),
  /** `true` only behind our Nginx, which overwrites `X-Real-IP` with the real client IP. */
  TRUST_PROXY: z.stringbool().default(false),
  /** Folder with the exported pack files (pack-tools `export`). Relative paths resolve from the API's working directory. */
  ASSETS_DIR: z.string().min(1).default('../../storage/pack/files'),
  SESSION_COOKIE_NAME: z
    .string()
    .regex(/^[\w-]+$/)
    .optional(),
  /** Reads (GET/HEAD) per IP per minute */
  RATE_LIMIT_MAX: z.coerce.number().int().min(1).default(600),
  /** Writes (POST/PUT/PATCH/DELETE) per IP per minute. */
  RATE_LIMIT_WRITE_MAX: z.coerce.number().int().min(1).default(60),
});

export type TEnv = z.infer<typeof envSchema>;

export const env: TEnv = envSchema.parse(process.env);

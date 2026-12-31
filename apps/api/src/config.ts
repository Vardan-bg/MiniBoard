import { z } from 'zod';

const emptyToUndefined = (value: unknown) =>
  typeof value === 'string' && value.trim() === '' ? undefined : value;

function parseCorsOrigins(value: string): string[] {
  return value
    .split(',')
    .map((origin) => origin.trim())
    .filter((origin) => origin.length > 0);
}

function isValidCorsOrigin(value: string): boolean {
  if (value === '*') return false;

  try {
    return new URL(value).origin === value;
  } catch {
    return false;
  }
}

const envSchema = z
  .object({
    NODE_ENV: z.preprocess(
      emptyToUndefined,
      z.enum(['development', 'test', 'production']).default('development'),
    ),
    HOST: z.preprocess(emptyToUndefined, z.string().default('0.0.0.0')),
    PORT: z.preprocess(emptyToUndefined, z.coerce.number().int().min(1).max(65535).default(3001)),
    LOG_LEVEL: z.preprocess(
      emptyToUndefined,
      z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).default('info'),
    ),
    CORS_ORIGINS: z.preprocess(emptyToUndefined, z.string().default('')),
  })
  .superRefine((data, ctx) => {
    const invalidOrigin = parseCorsOrigins(data.CORS_ORIGINS).find(
      (origin) => !isValidCorsOrigin(origin),
    );

    if (invalidOrigin === undefined) return;

    ctx.addIssue({
      code: 'custom',
      path: ['CORS_ORIGINS'],
      message:
        invalidOrigin === '*'
          ? 'Wildcard "*" is not allowed for CORS origins'
          : 'Each CORS origin must be an exact origin (scheme + host, optional port), without path or trailing slash',
    });
  });

export type Config = z.infer<typeof envSchema> & {
  corsOrigins: string[];
};

export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const result = envSchema.safeParse(env);

  if (!result.success) {
    const details = result.error.issues
      .map((issue) => `${issue.path.join('.') || '<root>'}: ${issue.message}`)
      .join('\n');

    throw new Error(`Invalid environment configuration:\n${details}`);
  }

  return {
    ...result.data,
    corsOrigins: parseCorsOrigins(result.data.CORS_ORIGINS),
  };
}

import { z } from "zod";

const envSchema = z.object({
  PORT: z.coerce.number().default(3000),
  VISUAL_CROSSING_API_KEY: z.string().min(1),
  VISUAL_CROSSING_TIMEOUT_MS: z.coerce.number().default(5000),
  REDIS_URL: z.string().default("redis://localhost:6379"),
  CACHE_TTL_SECONDS: z.coerce.number().int().positive().default(1800),
  RATE_LIMIT_MAX: z.coerce.number().int().positive().default(30),
  RATE_LIMIT_WINDOW_SECONDS: z.coerce.number().int().positive().default(60),
});

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  console.error(
    "Biến môi trường không hợp lệ:",
    z.flattenError(parsed.error).fieldErrors,
  );
  process.exit(1);
}

export const config = parsed.data;

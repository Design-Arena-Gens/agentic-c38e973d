import { z } from "zod";

const envSchema = z.object({
  GOOGLE_CLIENT_ID: z.string().min(1, "GOOGLE_CLIENT_ID is required"),
  GOOGLE_CLIENT_SECRET: z.string().min(1, "GOOGLE_CLIENT_SECRET is required"),
  GOOGLE_REFRESH_TOKEN: z.string().min(1, "GOOGLE_REFRESH_TOKEN is required"),
  GOOGLE_EMAIL_ADDRESS: z
    .string()
    .min(1, "GOOGLE_EMAIL_ADDRESS is required")
    .email("GOOGLE_EMAIL_ADDRESS must be a valid email"),
  GOOGLE_SHEET_ID: z.string().min(1, "GOOGLE_SHEET_ID is required"),
  GOOGLE_SHEET_TAB: z.string().default("Tasks"),
  SYNC_LOOKBACK_MINUTES: z.coerce.number().int().min(1).max(1440).default(15),
  IGNORE_LABEL_IDS: z
    .string()
    .optional()
    .transform((value) =>
      value
        ? value
            .split(",")
            .map((item) => item.trim())
            .filter(Boolean)
        : []
    )
});

let cachedEnv: z.infer<typeof envSchema> | null = null;

export const getEnv = () => {
  if (cachedEnv) {
    return cachedEnv;
  }

  const parsed = envSchema.safeParse({
    GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID,
    GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET,
    GOOGLE_REFRESH_TOKEN: process.env.GOOGLE_REFRESH_TOKEN,
    GOOGLE_EMAIL_ADDRESS: process.env.GOOGLE_EMAIL_ADDRESS,
    GOOGLE_SHEET_ID: process.env.GOOGLE_SHEET_ID,
    GOOGLE_SHEET_TAB: process.env.GOOGLE_SHEET_TAB,
    SYNC_LOOKBACK_MINUTES: process.env.SYNC_LOOKBACK_MINUTES,
    IGNORE_LABEL_IDS: process.env.IGNORE_LABEL_IDS
  });

  if (!parsed.success) {
    const formatted = parsed.error.flatten().fieldErrors;
    const missing = Object.entries(formatted)
      .map(([key, errors]) => `${key}: ${errors?.join(", ")}`)
      .join("; ");
    throw new Error(`Environment validation failed - ${missing}`);
  }

  cachedEnv = parsed.data;
  return cachedEnv;
};

export type Env = ReturnType<typeof getEnv>;

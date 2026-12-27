import "dotenv/config";
import { z } from "zod";

const schema = z.object({
  PORT: z.coerce.number().int().positive().default(5000),
  DATABASE_URL: z.string().min(1),
  JWT_SECRET: z.string().min(32),
  JWT_EXPIRES_IN: z.string().default("1d"),
  CLIENT_ORIGIN: z.string().url().default("http://localhost:5173"),
  SIMULATOR_INTERVAL_MS: z.coerce.number().int().min(250).default(3000),
  AI_SERVICE_URL: z.string().url().default("http://localhost:8000"),
  AI_SERVICE_TOKEN: z.string().default("local-ai-token"),
  AI_ALLOW_LOCAL_FALLBACK: z.coerce.boolean().default(true)
});

export const env = schema.parse(process.env);

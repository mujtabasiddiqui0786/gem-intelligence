import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z.object({
  DATABASE_URL: z.string().url(),
  REDIS_URL: z.string().url(),
  PORT: z.coerce.number().default(4000),
  JWT_ACCESS_SECRET: z.string(),
  JWT_REFRESH_SECRET: z.string(),
  SERVICE_TOKEN: z.string(),
  FILE_STORAGE_PATH: z.string().default("./storage/uploads"),
  QUEUE_PREFIX: z.string().default("gem-intel")
});

export const env = envSchema.parse(process.env);


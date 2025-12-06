import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const schema = z.object({
  DATABASE_URL: z.string().url(),
  REDIS_URL: z.string().url(),
  SERVICE_TOKEN: z.string(),
  QUEUE_PREFIX: z.string().default("gem-intel"),
  BACKEND_URL: z.string().optional()
});

export const env = schema.parse(process.env);


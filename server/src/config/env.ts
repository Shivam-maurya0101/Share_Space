import 'dotenv/config'
import { z } from 'zod'

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().default(8000),
  FRONTEND_URL: z.string().default('http://localhost:5173'),
  DATABASE_URL: z
    .string()
    .default('postgresql://sharespace:sharespace@localhost:5432/sharespace?schema=public'),
  JWT_SECRET: z.string().min(16).default('dev-only-jwt-secret-change-in-production'),
  COOKIE_SECRET: z.string().min(16).default('dev-only-cookie-secret-change-in-production'),
  REDIS_URL: z.string().optional().default(''),
  SMTP_HOST: z.string().optional().default(''),
  SMTP_PORT: z.coerce.number().default(587),
  SMTP_USER: z.string().optional().default(''),
  SMTP_PASS: z.string().optional().default(''),
  SMTP_FROM: z.string().default('ShareSpace <noreply@sharespace.edu>'),
  S3_ENDPOINT: z.string().optional().default(''),
  S3_BUCKET: z.string().optional().default(''),
  S3_ACCESS_KEY: z.string().optional().default(''),
  S3_SECRET_KEY: z.string().optional().default(''),
  S3_REGION: z.string().default('us-east-1'),
  UPLOAD_DIR: z.string().default('./uploads'),
})

export const env = envSchema.parse(process.env)

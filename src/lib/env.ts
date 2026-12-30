import { z } from "zod";

const serverEnvSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  APP_URL: z.string().default("http://localhost:3000"),
  DATABASE_URL: z.string().min(1).optional(),
  AUTH_SECRET: z.string().min(1).optional(),
  NEXTAUTH_SECRET: z.string().min(1).optional(),
  NEXTAUTH_URL: z.string().optional(),
  ADMIN_SEED_EMAIL: z.string().email().optional(),
  ADMIN_SEED_PASSWORD: z.string().min(6).optional(),
  STORAGE_PROVIDER: z.enum(["local", "s3"]).default("local"),
  PAYMENT_PROVIDER: z.enum(["mercadopago", "mock"]).default("mock"),
  SHIPPING_PROVIDER: z.enum(["rules", "correios", "mock"]).default("rules"),
  MERCADOPAGO_WEBHOOK_SECRET: z.string().min(1).optional()
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

export function getEnv(): ServerEnv {
  const parsed = serverEnvSchema.safeParse(process.env);
  if (!parsed.success) {
    const message = parsed.error.issues
      .map((i) => `${i.path.join(".")}: ${i.message}`)
      .join("; ");
    throw new Error(`Variáveis de ambiente inválidas: ${message}`);
  }
  return parsed.data;
}

export function getAuthSecret(): string {
  const secret = process.env.NEXTAUTH_SECRET || process.env.AUTH_SECRET;
  if (secret) return secret;
  const isBuild = process.env.NEXT_PHASE === "phase-production-build";
  const isTest = process.env.NODE_ENV === "test";
  if (isBuild || isTest) return "test-secret-not-for-production";
  throw new Error("NEXTAUTH_SECRET/AUTH_SECRET é obrigatório. Defina no .env (veja .env.example).");
}

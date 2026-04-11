export interface Env {
  // D1 Database
  DB: D1Database;

  // R2 Storage
  R2: R2Bucket;

  // KV
  KV: KVNamespace;

  // Environment Variables
  ENVIRONMENT: string;
  APP_NAME: string;
  FRONTEND_URL: string;

  // Secrets (set via wrangler secret put)
  GOOGLE_CLIENT_ID: string;
  GOOGLE_CLIENT_SECRET: string;
  MIDTRANS_SERVER_KEY: string;
  MIDTRANS_CLIENT_KEY: string;
  MIDTRANS_IS_PRODUCTION: string;
  SESSION_SECRET: string;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  avatar: string | null;
  role: string;
}

declare module 'hono' {
  interface ContextVariableMap {
    user: AuthUser;
  }
}

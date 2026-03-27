export interface Env {
  APP_KV: KVNamespace;
  APP_BUCKET: R2Bucket;
  ENVIRONMENT: string;
  FRONTEND_URL: string;
  FOUREVERLAND_API_KEY: string;
  CLERK_SECRET_KEY: string;
  CLERK_WEBHOOK_SECRET: string;
}

export interface AppVariables {
  userId: string;
}

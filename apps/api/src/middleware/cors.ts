import { cors } from 'hono/cors';

export function createCorsMiddleware() {
  return cors({
    origin: [
      'http://localhost:3000',
      'http://localhost:3001',
      'https://appbuilder.dev',
    ],
    allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowHeaders: ['Content-Type', 'Authorization'],
    exposeHeaders: [
      'X-RateLimit-Limit',
      'X-RateLimit-Remaining',
      'X-RateLimit-Reset',
    ],
    maxAge: 3600,
    credentials: true,
  });
}

import type { Context } from 'hono';
import type { Env } from '../types/env';

export function globalErrorHandler(err: Error, c: Context<{ Bindings: Env }>) {
  console.error(`[ERROR] ${err.message}`, {
    stack: err.stack,
    url: c.req.url,
    method: c.req.method,
  });

  const isProduction = c.env.ENVIRONMENT === 'production';

  return c.json(
    {
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: isProduction
          ? 'An unexpected error occurred. Please try again.'
          : err.message,
        ...(isProduction ? {} : { stack: err.stack }),
      },
    },
    500
  );
}

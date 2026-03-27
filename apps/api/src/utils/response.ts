import type { Context } from 'hono';

export function success<T>(
  c: Context,
  data: T,
  status: number = 200,
  meta?: { page?: number; limit?: number; total?: number }
) {
  return c.json(
    {
      success: true,
      data,
      ...(meta ? { meta } : {}),
    },
    status as any
  );
}

export function error(
  c: Context,
  code: string,
  message: string,
  status: number = 400,
  details?: unknown
) {
  return c.json(
    {
      success: false,
      error: {
        code,
        message,
        ...(details ? { details } : {}),
      },
    },
    status as any
  );
}

export function sseHeaders(): Record<string, string> {
  return {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    Connection: 'keep-alive',
    'X-Accel-Buffering': 'no',
  };
}

export function formatSSE(event: string, data: unknown): string {
  return `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
}

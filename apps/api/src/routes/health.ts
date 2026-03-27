import { Hono } from 'hono';
import type { Env } from '../types/env';

const health = new Hono<{ Bindings: Env }>();

health.get('/', (c) => {
  return c.json({
    status: 'healthy',
    service: 'ai-app-builder-api',
    timestamp: new Date().toISOString(),
    model: 'anthropic/claude-sonnet-4.6 via 4EVERLAND',
  });
});

export default health;

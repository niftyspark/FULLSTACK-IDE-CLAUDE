import { Hono } from 'hono';
import { logger } from 'hono/logger';
import type { Env, AppVariables } from './types/env';
import { createCorsMiddleware } from './middleware/cors';
import { authMiddleware } from './middleware/auth';
import { globalErrorHandler } from './middleware/error-handler';

import healthRoutes from './routes/health';
import projectRoutes from './routes/projects';
import aiRoutes from './routes/ai';
import billingRoutes from './routes/billing';
import exportRoutes from './routes/export';

const app = new Hono<{
  Bindings: Env;
  Variables: AppVariables;
}>();

app.use('*', logger());
app.use('*', createCorsMiddleware());
app.onError(globalErrorHandler);

app.route('/health', healthRoutes);

app.use('/api/v1/*', authMiddleware);

app.route('/api/v1/projects', projectRoutes);
app.route('/api/v1/ai', aiRoutes);
app.route('/api/v1/billing', billingRoutes);
app.route('/api/v1/export', exportRoutes);

app.notFound((c) => {
  return c.json(
    {
      success: false,
      error: {
        code: 'NOT_FOUND',
        message: `Route not found: ${c.req.method} ${c.req.path}`,
      },
    },
    404
  );
});

export default app;

import { Hono } from 'hono';
import type { Env, AppVariables } from '../types/env';
import { success, error } from '../utils/response';
import { BillingService } from '../services/billing-service';
import { paginationSchema } from '@shared/lib';

const billing = new Hono<{ Bindings: Env; Variables: AppVariables }>();

billing.get('/', async (c) => {
  const userId = c.get('userId');

  try {
    const service = new BillingService(c.env.APP_KV);
    await service.dailyFreeRefill(userId).catch(() => {});
    const billingRecord = await service.getBillingRecord(userId);
    return success(c, { billing: billingRecord });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to get billing info';
    return error(c, 'BILLING_ERROR', message, 500);
  }
});

billing.get('/usage', async (c) => {
  const userId = c.get('userId');

  const query = paginationSchema.safeParse({
    page: c.req.query('page'),
    limit: c.req.query('limit'),
  });

  if (!query.success) {
    return error(c, 'VALIDATION_ERROR', 'Invalid query parameters', 400);
  }

  try {
    const service = new BillingService(c.env.APP_KV);
    const { transactions, total } = await service.getTransactions(
      userId,
      query.data.page,
      query.data.limit
    );

    return success(c, { transactions }, 200, {
      page: query.data.page,
      limit: query.data.limit,
      total,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to get usage history';
    return error(c, 'BILLING_ERROR', message, 500);
  }
});

export default billing;

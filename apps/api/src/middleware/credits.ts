import { createMiddleware } from 'hono/factory';
import type { Env, AppVariables } from '../types/env';
import { userCreditsKey } from '../db/schema';
import type { CreditRecord } from '@shared/lib';

export function requireCredits(requiredCredits: number) {
  return createMiddleware<{
    Bindings: Env;
    Variables: AppVariables;
  }>(async (c, next) => {
    const userId = c.get('userId');
    const creditsData = await c.env.APP_KV.get(userCreditsKey(userId));

    if (!creditsData) {
      return c.json(
        {
          success: false,
          error: {
            code: 'CREDITS_NOT_FOUND',
            message: 'Credit record not found. Please contact support.',
          },
        },
        500
      );
    }

    const credits: CreditRecord = JSON.parse(creditsData);

    if (credits.balance < requiredCredits) {
      return c.json(
        {
          success: false,
          error: {
            code: 'INSUFFICIENT_CREDITS',
            message: `This operation requires ${requiredCredits} credits, but you only have ${credits.balance}.`,
            details: {
              required: requiredCredits,
              available: credits.balance,
            },
          },
        },
        402
      );
    }

    await next();
  });
}

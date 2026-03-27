import { Hono } from 'hono';
import type { Env, AppVariables } from '../types/env';
import { success, error, sseHeaders } from '../utils/response';
import { requireCredits } from '../middleware/credits';
import { AIService } from '../services/ai-service';
import {
  generateAppSchema,
  modifyCodeSchema,
  fixCodeSchema,
  explainCodeSchema,
  CREDIT_COSTS,
  AI_MODEL,
} from '@shared/lib';

const ai = new Hono<{ Bindings: Env; Variables: AppVariables }>();

ai.post('/generate', requireCredits(CREDIT_COSTS.APP_GENERATION), async (c) => {
  const userId = c.get('userId');

  const body = await c.req.json();
  const validation = generateAppSchema.safeParse(body);

  if (!validation.success) {
    return error(c, 'VALIDATION_ERROR', 'Invalid request', 400, validation.error.issues);
  }

  const { projectId, prompt } = validation.data;

  try {
    const aiService = new AIService(c.env);
    const stream = await aiService.generateApp(userId, projectId, prompt);

    return new Response(stream, {
      headers: sseHeaders(),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Generation failed';
    return error(c, 'GENERATION_FAILED', message, 500);
  }
});

ai.post('/modify', requireCredits(CREDIT_COSTS.CODE_MODIFICATION), async (c) => {
  const userId = c.get('userId');

  const body = await c.req.json();
  const validation = modifyCodeSchema.safeParse(body);

  if (!validation.success) {
    return error(c, 'VALIDATION_ERROR', 'Invalid request', 400, validation.error.issues);
  }

  const { projectId, prompt, filePath } = validation.data;

  try {
    const aiService = new AIService(c.env);
    const stream = await aiService.modifyCode(userId, projectId, prompt, filePath);

    return new Response(stream, { headers: sseHeaders() });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Modification failed';
    return error(c, 'MODIFICATION_FAILED', message, 500);
  }
});

ai.post('/fix', requireCredits(CREDIT_COSTS.BUG_FIX), async (c) => {
  const userId = c.get('userId');

  const body = await c.req.json();
  const validation = fixCodeSchema.safeParse(body);

  if (!validation.success) {
    return error(c, 'VALIDATION_ERROR', 'Invalid request', 400, validation.error.issues);
  }

  const { projectId, errorMessage, filePath } = validation.data;

  try {
    const aiService = new AIService(c.env);
    const stream = await aiService.fixCode(userId, projectId, errorMessage, filePath);

    return new Response(stream, { headers: sseHeaders() });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Fix failed';
    return error(c, 'FIX_FAILED', message, 500);
  }
});

ai.post('/explain', requireCredits(CREDIT_COSTS.CODE_EXPLANATION), async (c) => {
  const userId = c.get('userId');

  const body = await c.req.json();
  const validation = explainCodeSchema.safeParse(body);

  if (!validation.success) {
    return error(c, 'VALIDATION_ERROR', 'Invalid request', 400, validation.error.issues);
  }

  try {
    const aiService = new AIService(c.env);
    const explanation = await aiService.explainCode(userId, validation.data.code);

    return success(c, { explanation });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Explanation failed';
    return error(c, 'EXPLANATION_FAILED', message, 500);
  }
});

ai.get('/model', (c) => {
  return success(c, {
    model: {
      id: AI_MODEL.id,
      name: AI_MODEL.name,
      provider: AI_MODEL.provider,
      description: AI_MODEL.description,
      capabilities: AI_MODEL.capabilities,
      costPerRequest: AI_MODEL.costPerRequest,
      maxTokens: AI_MODEL.maxTokens,
    },
  });
});

export default ai;

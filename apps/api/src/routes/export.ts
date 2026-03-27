import { Hono } from 'hono';
import type { Env, AppVariables } from '../types/env';
import { success, error } from '../utils/response';
import { ExportService } from '../services/export-service';

const exportRoutes = new Hono<{ Bindings: Env; Variables: AppVariables }>();

exportRoutes.post('/:projectId/export', async (c) => {
  const userId = c.get('userId');
  const projectId = c.req.param('projectId');

  try {
    const service = new ExportService(c.env.APP_KV, c.env.APP_BUCKET);
    const result = await service.generateExport(projectId, userId);

    return success(c, result, 201);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Export failed';
    return error(c, 'EXPORT_FAILED', message, 500);
  }
});

exportRoutes.get('/:exportId', async (c) => {
  const exportId = c.req.param('exportId');

  try {
    const service = new ExportService(c.env.APP_KV, c.env.APP_BUCKET);
    const file = await service.getExport(exportId);

    if (!file) {
      return error(c, 'NOT_FOUND', 'Export not found or expired', 404);
    }

    return new Response(file.body, {
      headers: {
        'Content-Type': 'application/octet-stream',
        'Content-Disposition': `attachment; filename="project-export.txt"`,
      },
    });
  } catch (err) {
    return error(c, 'DOWNLOAD_FAILED', 'Failed to download export', 500);
  }
});

export default exportRoutes;

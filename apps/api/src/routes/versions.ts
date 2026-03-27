import { Hono } from 'hono';
import type { Env, AppVariables } from '../types/env';
import { success, error } from '../utils/response';
import { VersionService } from '../services/version-service';
import { projectKey } from '../db/schema';
import type { ProjectRecord } from '@shared/lib';

const versions = new Hono<{ Bindings: Env; Variables: AppVariables }>();

versions.get('/', async (c) => {
  const userId = c.get('userId');
  const pathParts = c.req.path.split('/');
  const pidIndex = pathParts.indexOf('projects') + 1;
  const pid = pathParts[pidIndex];

  if (!pid) return error(c, 'BAD_REQUEST', 'Project ID required', 400);

  const projectData = await c.env.APP_KV.get(projectKey(pid));
  if (!projectData) return error(c, 'NOT_FOUND', 'Project not found', 404);
  const project: ProjectRecord = JSON.parse(projectData);
  if (project.userId !== userId) return error(c, 'FORBIDDEN', 'Access denied', 403);

  const service = new VersionService(c.env.APP_KV);
  const versionsList = await service.listVersions(pid);

  return success(c, { versions: versionsList });
});

export default versions;

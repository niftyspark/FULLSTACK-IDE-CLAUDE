import { Hono } from 'hono';
import type { Env, AppVariables } from '../types/env';
import { success, error } from '../utils/response';
import { generateProjectId } from '../utils/crypto';
import {
  userProjectsKey,
  projectKey,
  projectFilesKey,
  projectVersionsKey,
  projectChatKey,
} from '../db/schema';
import {
  createProjectSchema,
  updateProjectSchema,
  paginationSchema,
} from '@shared/lib';
import type {
  ProjectRecord,
  FileTreeRecord,
  VersionListRecord,
  ChatHistoryRecord,
} from '@shared/lib';

const projects = new Hono<{
  Bindings: Env;
  Variables: AppVariables;
}>();

projects.get('/', async (c) => {
  const userId = c.get('userId');

  const query = paginationSchema.safeParse({
    page: c.req.query('page'),
    limit: c.req.query('limit'),
    sort: c.req.query('sort'),
    order: c.req.query('order'),
    search: c.req.query('search'),
  });

  if (!query.success) {
    return error(c, 'VALIDATION_ERROR', 'Invalid query parameters', 400, query.error.issues);
  }

  const { page, limit, sort, order, search } = query.data;

  const projectIdsData = await c.env.APP_KV.get(userProjectsKey(userId));
  const projectIds: string[] = projectIdsData ? JSON.parse(projectIdsData) : [];

  if (projectIds.length === 0) {
    return success(c, { projects: [] }, 200, { page, limit, total: 0 });
  }

  const projectPromises = projectIds.map((id) =>
    c.env.APP_KV.get(projectKey(id))
  );
  const projectsData = await Promise.all(projectPromises);

  let projectList: ProjectRecord[] = projectsData
    .filter((data): data is string => data !== null)
    .map((data) => JSON.parse(data) as ProjectRecord);

  if (search) {
    const searchLower = search.toLowerCase();
    projectList = projectList.filter(
      (p) =>
        p.name.toLowerCase().includes(searchLower) ||
        p.description.toLowerCase().includes(searchLower)
    );
  }

  projectList.sort((a, b) => {
    const aVal = a[sort as keyof ProjectRecord] as string;
    const bVal = b[sort as keyof ProjectRecord] as string;
    const comparison = aVal < bVal ? -1 : aVal > bVal ? 1 : 0;
    return order === 'asc' ? comparison : -comparison;
  });

  const total = projectList.length;
  const start = (page - 1) * limit;
  const paginatedProjects = projectList.slice(start, start + limit);

  return success(c, { projects: paginatedProjects }, 200, { page, limit, total });
});

projects.post('/', async (c) => {
  const userId = c.get('userId');

  const body = await c.req.json();
  const validation = createProjectSchema.safeParse(body);

  if (!validation.success) {
    return error(c, 'VALIDATION_ERROR', 'Invalid project data', 400, validation.error.issues);
  }

  const { name, description, framework } = validation.data;
  const now = new Date().toISOString();
  const projectId = generateProjectId();

  const project: ProjectRecord = {
    id: projectId,
    userId,
    name,
    description,
    framework,
    status: 'draft',
    currentVersionId: null,
    totalVersions: 0,
    createdAt: now,
    updatedAt: now,
    thumbnail: null,
  };

  await c.env.APP_KV.put(projectKey(projectId), JSON.stringify(project));

  const fileTree: FileTreeRecord = {
    projectId,
    files: [],
    updatedAt: now,
  };
  await c.env.APP_KV.put(projectFilesKey(projectId), JSON.stringify(fileTree));

  const versionList: VersionListRecord = {
    projectId,
    versions: [],
  };
  await c.env.APP_KV.put(
    projectVersionsKey(projectId),
    JSON.stringify(versionList)
  );

  const chatHistory: ChatHistoryRecord = {
    projectId,
    messages: [],
  };
  await c.env.APP_KV.put(projectChatKey(projectId), JSON.stringify(chatHistory));

  const projectIdsData = await c.env.APP_KV.get(userProjectsKey(userId));
  const projectIds: string[] = projectIdsData ? JSON.parse(projectIdsData) : [];
  projectIds.push(projectId);
  await c.env.APP_KV.put(userProjectsKey(userId), JSON.stringify(projectIds));

  return success(c, { project }, 201);
});

projects.get('/:projectId', async (c) => {
  const userId = c.get('userId');
  const projectId = c.req.param('projectId');

  const projectData = await c.env.APP_KV.get(projectKey(projectId));

  if (!projectData) {
    return error(c, 'NOT_FOUND', 'Project not found', 404);
  }

  const project: ProjectRecord = JSON.parse(projectData);

  if (project.userId !== userId) {
    return error(c, 'FORBIDDEN', 'You do not have access to this project', 403);
  }

  return success(c, { project });
});

projects.put('/:projectId', async (c) => {
  const userId = c.get('userId');
  const projectId = c.req.param('projectId');

  const projectData = await c.env.APP_KV.get(projectKey(projectId));
  if (!projectData) {
    return error(c, 'NOT_FOUND', 'Project not found', 404);
  }

  const project: ProjectRecord = JSON.parse(projectData);

  if (project.userId !== userId) {
    return error(c, 'FORBIDDEN', 'You do not have access to this project', 403);
  }

  const body = await c.req.json();
  const validation = updateProjectSchema.safeParse(body);

  if (!validation.success) {
    return error(c, 'VALIDATION_ERROR', 'Invalid update data', 400, validation.error.issues);
  }

  const updates = validation.data;
  if (updates.name !== undefined) project.name = updates.name;
  if (updates.description !== undefined) project.description = updates.description;
  if (updates.framework !== undefined) project.framework = updates.framework;
  project.updatedAt = new Date().toISOString();

  await c.env.APP_KV.put(projectKey(projectId), JSON.stringify(project));

  return success(c, { project });
});

projects.delete('/:projectId', async (c) => {
  const userId = c.get('userId');
  const projectId = c.req.param('projectId');

  const projectData = await c.env.APP_KV.get(projectKey(projectId));
  if (!projectData) {
    return error(c, 'NOT_FOUND', 'Project not found', 404);
  }

  const project: ProjectRecord = JSON.parse(projectData);

  if (project.userId !== userId) {
    return error(c, 'FORBIDDEN', 'You do not have access to this project', 403);
  }

  await Promise.all([
    c.env.APP_KV.delete(projectKey(projectId)),
    c.env.APP_KV.delete(projectFilesKey(projectId)),
    c.env.APP_KV.delete(projectVersionsKey(projectId)),
    c.env.APP_KV.delete(projectChatKey(projectId)),
  ]);

  const projectIdsData = await c.env.APP_KV.get(userProjectsKey(userId));
  if (projectIdsData) {
    const projectIds: string[] = JSON.parse(projectIdsData);
    const updatedIds = projectIds.filter((id) => id !== projectId);
    await c.env.APP_KV.put(userProjectsKey(userId), JSON.stringify(updatedIds));
  }

  return success(c, { deleted: true });
});

export default projects;

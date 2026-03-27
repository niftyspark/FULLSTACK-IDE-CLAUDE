export const userKey = (userId: string) => `user:${userId}`;
export const userProjectsKey = (userId: string) => `user:${userId}:projects`;
export const userCreditsKey = (userId: string) => `user:${userId}:credits`;

export const projectKey = (projectId: string) => `project:${projectId}`;
export const projectFilesKey = (projectId: string) => `project:${projectId}:files`;
export const projectVersionsKey = (projectId: string) => `project:${projectId}:versions`;
export const versionKey = (projectId: string, versionId: string) => `project:${projectId}:version:${versionId}`;
export const projectChatKey = (projectId: string) => `project:${projectId}:chat`;

export const billingKey = (userId: string) => `billing:${userId}`;
export const transactionsKey = (userId: string) => `billing:${userId}:transactions`;

export const rateLimitKey = (userId: string, endpoint: string) => `ratelimit:${userId}:${endpoint}`;

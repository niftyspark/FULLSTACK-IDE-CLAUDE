import { FourEverlandProvider } from '../providers/foureverland';
import { buildAppGeneratorPrompt } from '../prompts/app-generator';
import { buildCodeEditorPrompt } from '../prompts/code-editor';
import { buildBugFixerPrompt } from '../prompts/bug-fixer';
import { buildExplainerPrompt } from '../prompts/explainer';
import { formatSSE } from '../utils/response';
import { generateVersionId, generateMessageId } from '../utils/crypto';
import {
  projectKey,
  projectFilesKey,
  projectVersionsKey,
  versionKey,
  projectChatKey,
  userCreditsKey,
} from '../db/schema';
import type { Env } from '../types/env';
import type {
  FileNode,
  ProjectRecord,
  FileTreeRecord,
  VersionListRecord,
  VersionRecord,
  CreditRecord,
  ChatHistoryRecord,
  FourEverlandMessage,
} from '@shared/lib';
import { CREDIT_COSTS } from '@shared/lib';

export class AIService {
  private provider: FourEverlandProvider;
  private kv: KVNamespace;

  constructor(env: Env) {
    this.provider = new FourEverlandProvider(env.FOUREVERLAND_API_KEY);
    this.kv = env.APP_KV;
  }

  async generateApp(
    userId: string,
    projectId: string,
    prompt: string
  ): Promise<ReadableStream> {
    const projectData = await this.kv.get(projectKey(projectId));
    if (!projectData) {
      throw new Error('Project not found');
    }
    const project: ProjectRecord = JSON.parse(projectData);

    if (project.userId !== userId) {
      throw new Error('Access denied');
    }

    const filesData = await this.kv.get(projectFilesKey(projectId));
    const existingFiles: FileNode[] = filesData
      ? (JSON.parse(filesData) as FileTreeRecord).files
      : [];

    const systemPrompt = buildAppGeneratorPrompt(
      project.framework,
      existingFiles
    );

    const messages: FourEverlandMessage[] = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: prompt },
    ];

    await this.deductCredits(userId, CREDIT_COSTS.APP_GENERATION, `App generation — ${project.name}`);

    project.status = 'generating';
    project.updatedAt = new Date().toISOString();
    await this.kv.put(projectKey(projectId), JSON.stringify(project));

    try {
      const aiStream = await this.provider.generateStream(messages);
      return this.createSSEStream(aiStream, userId, projectId, project, prompt);
    } catch (err) {
      await this.refundCredits(userId, CREDIT_COSTS.APP_GENERATION, 'Refund — generation failed');
      project.status = 'error';
      project.updatedAt = new Date().toISOString();
      await this.kv.put(projectKey(projectId), JSON.stringify(project));
      throw err;
    }
  }

  async modifyCode(
    userId: string,
    projectId: string,
    prompt: string,
    filePath?: string
  ): Promise<ReadableStream> {
    const projectData = await this.kv.get(projectKey(projectId));
    if (!projectData) throw new Error('Project not found');
    const project: ProjectRecord = JSON.parse(projectData);
    if (project.userId !== userId) throw new Error('Access denied');

    const filesData = await this.kv.get(projectFilesKey(projectId));
    const existingFiles: FileNode[] = filesData
      ? (JSON.parse(filesData) as FileTreeRecord).files
      : [];

    const systemPrompt = buildCodeEditorPrompt(existingFiles, filePath);
    const messages: FourEverlandMessage[] = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: prompt },
    ];

    await this.deductCredits(userId, CREDIT_COSTS.CODE_MODIFICATION, `Code modification — ${project.name}`);

    try {
      const aiStream = await this.provider.generateStream(messages);
      return this.createSSEStream(aiStream, userId, projectId, project, prompt);
    } catch (err) {
      await this.refundCredits(userId, CREDIT_COSTS.CODE_MODIFICATION, 'Refund — modification failed');
      throw err;
    }
  }

  async fixCode(
    userId: string,
    projectId: string,
    errorMessage: string,
    filePath?: string
  ): Promise<ReadableStream> {
    const projectData = await this.kv.get(projectKey(projectId));
    if (!projectData) throw new Error('Project not found');
    const project: ProjectRecord = JSON.parse(projectData);
    if (project.userId !== userId) throw new Error('Access denied');

    const filesData = await this.kv.get(projectFilesKey(projectId));
    const existingFiles: FileNode[] = filesData
      ? (JSON.parse(filesData) as FileTreeRecord).files
      : [];

    const systemPrompt = buildBugFixerPrompt(existingFiles, errorMessage, filePath);
    const messages: FourEverlandMessage[] = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: `Fix this error:\n\n${errorMessage}` },
    ];

    await this.deductCredits(userId, CREDIT_COSTS.BUG_FIX, `Bug fix — ${project.name}`);

    try {
      const aiStream = await this.provider.generateStream(messages);
      return this.createSSEStream(aiStream, userId, projectId, project, `Fix: ${errorMessage.slice(0, 100)}`);
    } catch (err) {
      await this.refundCredits(userId, CREDIT_COSTS.BUG_FIX, 'Refund — fix failed');
      throw err;
    }
  }

  async explainCode(userId: string, code: string): Promise<string> {
    await this.deductCredits(userId, CREDIT_COSTS.CODE_EXPLANATION, 'Code explanation');

    try {
      const systemPrompt = buildExplainerPrompt();
      const messages: FourEverlandMessage[] = [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: `Please explain this code:\n\n\`\`\`\n${code}\n\`\`\`` },
      ];

      return await this.provider.generate(messages, {
        temperature: 0.5,
        maxTokens: 4096,
      });
    } catch (err) {
      await this.refundCredits(userId, CREDIT_COSTS.CODE_EXPLANATION, 'Refund — explanation failed');
      throw err;
    }
  }

  private createSSEStream(
    aiStream: ReadableStream<string>,
    userId: string,
    projectId: string,
    project: ProjectRecord,
    prompt: string
  ): ReadableStream {
    const kv = this.kv;
    const encoder = new TextEncoder();

    let fullResponse = '';

    return new ReadableStream({
      async start(controller) {
        controller.enqueue(
          encoder.encode(
            formatSSE('status', {
              status: 'generating',
              message: 'Claude Sonnet 4.6 is generating your app...',
            })
          )
        );

        const reader = aiStream.getReader();

        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            fullResponse += value;

            controller.enqueue(
              encoder.encode(
                formatSSE('token', { content: value, type: 'code' })
              )
            );
          }

          controller.enqueue(
            encoder.encode(
              formatSSE('status', {
                status: 'parsing',
                message: 'Parsing generated files...',
              })
            )
          );

          const parsedFiles = parseGeneratedFiles(fullResponse);

          controller.enqueue(
            encoder.encode(
              formatSSE('status', {
                status: 'saving',
                message: 'Saving project files...',
              })
            )
          );

          const now = new Date().toISOString();

          const fileTree: FileTreeRecord = {
            projectId,
            files: parsedFiles,
            updatedAt: now,
          };
          await kv.put(projectFilesKey(projectId), JSON.stringify(fileTree));

          const versionId = generateVersionId();
          const versionNumber = project.totalVersions + 1;

          const version: VersionRecord = {
            id: versionId,
            projectId,
            number: versionNumber,
            label: `v${versionNumber} — ${prompt.slice(0, 50)}`,
            files: parsedFiles,
            prompt,
            aiResponse: fullResponse,
            parentVersionId: project.currentVersionId,
            createdAt: now,
          };

          await kv.put(versionKey(projectId, versionId), JSON.stringify(version));

          const versionsData = await kv.get(projectVersionsKey(projectId));
          const versionList: VersionListRecord = versionsData
            ? JSON.parse(versionsData)
            : { projectId, versions: [] };

          versionList.versions.push({
            id: versionId,
            number: versionNumber,
            label: version.label,
            prompt,
            createdAt: now,
          });

          await kv.put(
            projectVersionsKey(projectId),
            JSON.stringify(versionList)
          );

          project.status = 'ready';
          project.currentVersionId = versionId;
          project.totalVersions = versionNumber;
          project.updatedAt = now;
          await kv.put(projectKey(projectId), JSON.stringify(project));

          const chatData = await kv.get(projectChatKey(projectId));
          const chatHistory: ChatHistoryRecord = chatData
            ? JSON.parse(chatData)
            : { projectId, messages: [] };

          chatHistory.messages.push(
            {
              id: generateMessageId(),
              role: 'user',
              content: prompt,
              timestamp: now,
            },
            {
              id: generateMessageId(),
              role: 'assistant',
              content: fullResponse,
              creditsUsed: CREDIT_COSTS.APP_GENERATION,
              timestamp: now,
              metadata: {
                filesModified: parsedFiles.map((f) => f.path),
                versionCreated: versionId,
              },
            }
          );

          await kv.put(projectChatKey(projectId), JSON.stringify(chatHistory));

          controller.enqueue(
            encoder.encode(
              formatSSE('done', {
                versionId,
                creditsUsed: CREDIT_COSTS.APP_GENERATION,
                filesCreated: parsedFiles.length,
              })
            )
          );

          controller.close();
        } catch (err) {
          const message =
            err instanceof Error ? err.message : 'Generation failed';
          controller.enqueue(
            encoder.encode(
              formatSSE('error', {
                code: 'GENERATION_FAILED',
                message,
              })
            )
          );
          controller.close();
        }
      },
    });
  }

  private async deductCredits(
    userId: string,
    amount: number,
    description: string
  ): Promise<void> {
    const creditsData = await this.kv.get(userCreditsKey(userId));
    if (!creditsData) throw new Error('Credit record not found');

    const credits: CreditRecord = JSON.parse(creditsData);

    if (credits.balance < amount) {
      throw new Error(`Insufficient credits. Required: ${amount}, Available: ${credits.balance}`);
    }

    credits.balance -= amount;
    credits.totalUsed += amount;
    credits.updatedAt = new Date().toISOString();

    await this.kv.put(userCreditsKey(userId), JSON.stringify(credits));
  }

  private async refundCredits(
    userId: string,
    amount: number,
    description: string
  ): Promise<void> {
    const creditsData = await this.kv.get(userCreditsKey(userId));
    if (!creditsData) return;

    const credits: CreditRecord = JSON.parse(creditsData);
    credits.balance += amount;
    credits.totalUsed -= amount;
    credits.updatedAt = new Date().toISOString();

    await this.kv.put(userCreditsKey(userId), JSON.stringify(credits));
  }
}

export function parseGeneratedFiles(response: string): FileNode[] {
  const files: FileNode[] = [];
  const fileBlockRegex = /```file:([^\n]+)\n([\s\S]*?)```/g;
  let match: RegExpExecArray | null;

  while ((match = fileBlockRegex.exec(response)) !== null) {
    const filePath = match[1].trim();
    const content = match[2];
    const extension = filePath.split('.').pop() || '';
    const language = getLanguageFromExtension(extension);

    files.push({
      path: filePath,
      type: 'file',
      content,
      language,
      size: new TextEncoder().encode(content).length,
    });
  }

  const directories = new Set<string>();
  for (const file of files) {
    const parts = file.path.split('/');
    for (let i = 1; i < parts.length; i++) {
      directories.add(parts.slice(0, i).join('/'));
    }
  }

  for (const dir of directories) {
    files.push({
      path: dir,
      type: 'directory',
    });
  }

  return files;
}

function getLanguageFromExtension(ext: string): string {
  const map: Record<string, string> = {
    ts: 'typescript',
    tsx: 'typescript',
    js: 'javascript',
    jsx: 'javascript',
    json: 'json',
    html: 'html',
    css: 'css',
    scss: 'scss',
    md: 'markdown',
    vue: 'vue',
    svelte: 'svelte',
    yaml: 'yaml',
    yml: 'yaml',
    toml: 'toml',
    py: 'python',
    sh: 'shell',
    bash: 'shell',
  };
  return map[ext] || 'plaintext';
}

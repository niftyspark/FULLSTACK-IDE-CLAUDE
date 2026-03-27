import {
  projectKey,
  projectFilesKey,
  projectVersionsKey,
  versionKey,
} from '../db/schema';
import { generateVersionId } from '../utils/crypto';
import type {
  VersionRecord,
  VersionSummary,
  VersionListRecord,
  FileNode,
  FileTreeRecord,
  ProjectRecord,
} from '@shared/lib';

export interface DiffResult {
  version1: VersionSummary;
  version2: VersionSummary;
  changes: FileDiff[];
  stats: {
    added: number;
    removed: number;
    modified: number;
    unchanged: number;
  };
}

export interface FileDiff {
  path: string;
  status: 'added' | 'removed' | 'modified' | 'unchanged';
  oldContent?: string;
  newContent?: string;
}

export class VersionService {
  private kv: KVNamespace;

  constructor(kv: KVNamespace) {
    this.kv = kv;
  }

  async createVersion(
    projectId: string,
    files: FileNode[],
    prompt: string,
    aiResponse: string
  ): Promise<VersionRecord> {
    const now = new Date().toISOString();

    const projectData = await this.kv.get(projectKey(projectId));
    if (!projectData) throw new Error('Project not found');
    const project: ProjectRecord = JSON.parse(projectData);

    const versionId = generateVersionId();
    const versionNumber = project.totalVersions + 1;

    const version: VersionRecord = {
      id: versionId,
      projectId,
      number: versionNumber,
      label: `v${versionNumber} — ${prompt.slice(0, 50)}`,
      files,
      prompt,
      aiResponse,
      parentVersionId: project.currentVersionId,
      createdAt: now,
    };

    await this.kv.put(versionKey(projectId, versionId), JSON.stringify(version));

    const versionsData = await this.kv.get(projectVersionsKey(projectId));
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

    await this.kv.put(projectVersionsKey(projectId), JSON.stringify(versionList));

    project.currentVersionId = versionId;
    project.totalVersions = versionNumber;
    project.status = 'ready';
    project.updatedAt = now;
    await this.kv.put(projectKey(projectId), JSON.stringify(project));

    return version;
  }

  async listVersions(projectId: string): Promise<VersionSummary[]> {
    const data = await this.kv.get(projectVersionsKey(projectId));
    if (!data) return [];

    const versionList: VersionListRecord = JSON.parse(data);
    return versionList.versions;
  }

  async getVersion(
    projectId: string,
    versionId: string
  ): Promise<VersionRecord | null> {
    const data = await this.kv.get(versionKey(projectId, versionId));
    if (!data) return null;
    return JSON.parse(data);
  }

  async restoreVersion(
    projectId: string,
    versionId: string
  ): Promise<ProjectRecord> {
    const version = await this.getVersion(projectId, versionId);
    if (!version) throw new Error('Version not found');

    const now = new Date().toISOString();
    const fileTree: FileTreeRecord = {
      projectId,
      files: version.files,
      updatedAt: now,
    };
    await this.kv.put(projectFilesKey(projectId), JSON.stringify(fileTree));

    await this.createVersion(
      projectId,
      version.files,
      `Restored to v${version.number}`,
      `Restored from version ${version.number}: ${version.label}`
    );

    const projectData = await this.kv.get(projectKey(projectId));
    return JSON.parse(projectData!);
  }

  async diffVersions(
    projectId: string,
    versionId1: string,
    versionId2: string
  ): Promise<DiffResult> {
    const [v1, v2] = await Promise.all([
      this.getVersion(projectId, versionId1),
      this.getVersion(projectId, versionId2),
    ]);

    if (!v1 || !v2) throw new Error('Version not found');

    const v1Files = new Map<string, string>();
    const v2Files = new Map<string, string>();

    for (const file of v1.files) {
      if (file.type === 'file' && file.content) {
        v1Files.set(file.path, file.content);
      }
    }

    for (const file of v2.files) {
      if (file.type === 'file' && file.content) {
        v2Files.set(file.path, file.content);
      }
    }

    const changes: FileDiff[] = [];
    const allPaths = new Set([...v1Files.keys(), ...v2Files.keys()]);
    let added = 0, removed = 0, modified = 0, unchanged = 0;

    for (const path of allPaths) {
      const oldContent = v1Files.get(path);
      const newContent = v2Files.get(path);

      if (!oldContent && newContent) {
        changes.push({ path, status: 'added', newContent });
        added++;
      } else if (oldContent && !newContent) {
        changes.push({ path, status: 'removed', oldContent });
        removed++;
      } else if (oldContent && newContent && oldContent !== newContent) {
        changes.push({ path, status: 'modified', oldContent, newContent });
        modified++;
      } else {
        changes.push({ path, status: 'unchanged' });
        unchanged++;
      }
    }

    const versions = await this.listVersions(projectId);
    const summary1 = versions.find((v) => v.id === versionId1)!;
    const summary2 = versions.find((v) => v.id === versionId2)!;

    return {
      version1: summary1,
      version2: summary2,
      changes: changes.filter((c) => c.status !== 'unchanged'),
      stats: { added, removed, modified, unchanged },
    };
  }
}

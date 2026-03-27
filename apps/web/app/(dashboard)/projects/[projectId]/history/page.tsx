'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import dynamic from 'next/dynamic';
import VersionTimeline from '@/components/history/version-timeline';
import RestoreDialog from '@/components/history/restore-dialog';
import type { VersionSummary } from '@shared/lib';

const DiffViewer = dynamic(() => import('@/components/history/diff-viewer'), {
  ssr: false,
});

const MOCK_VERSIONS: VersionSummary[] = [
  {
    id: 'v1',
    number: 1,
    label: 'v1 — Initial generation',
    prompt: 'Build a todo app with React and TypeScript',
    createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
  },
  {
    id: 'v2',
    number: 2,
    label: 'v2 — Added dark mode',
    prompt: 'Add a dark mode toggle with persistent theme preference',
    createdAt: new Date(Date.now() - 3600000).toISOString(),
  },
  {
    id: 'v3',
    number: 3,
    label: 'v3 — Added drag and drop',
    prompt: 'Add drag and drop reordering to the todo list',
    createdAt: new Date().toISOString(),
  },
];

export default function HistoryPage() {
  const params = useParams();
  const projectId = params.projectId as string;

  const [selectedVersionId, setSelectedVersionId] = useState<string | null>(null);
  const [restoreVersion, setRestoreVersion] = useState<VersionSummary | null>(null);
  const [isRestoring, setIsRestoring] = useState(false);

  async function handleRestore() {
    if (!restoreVersion) return;
    setIsRestoring(true);

    try {
      await new Promise((resolve) => setTimeout(resolve, 1500));
      setRestoreVersion(null);
    } catch (err) {
      console.error('Restore failed:', err);
    } finally {
      setIsRestoring(false);
    }
  }

  return (
    <div className="h-[calc(100vh-8rem)] flex">
      <div className="w-80 shrink-0 border-r border-border">
        <VersionTimeline
          versions={MOCK_VERSIONS}
          currentVersionId="v3"
          selectedVersionId={selectedVersionId}
          onSelectVersion={setSelectedVersionId}
          onRestoreVersion={(id) => {
            const version = MOCK_VERSIONS.find((v) => v.id === id);
            if (version) setRestoreVersion(version);
          }}
        />
      </div>

      <div className="flex-1">
        <DiffViewer
          diff={null}
          selectedFile={null}
          onSelectFile={() => {}}
        />
      </div>

      <RestoreDialog
        open={!!restoreVersion}
        onClose={() => setRestoreVersion(null)}
        version={restoreVersion}
        onConfirm={handleRestore}
        isLoading={isRestoring}
      />
    </div>
  );
}

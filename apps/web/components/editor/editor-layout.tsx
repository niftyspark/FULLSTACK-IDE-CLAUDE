'use client';

import dynamic from 'next/dynamic';
import { useEditorStore } from '@/stores/editor-store';
import EditorTabs from './editor-tabs';
import EditorToolbar from './editor-toolbar';
import FileExplorer from './file-explorer';
import PreviewToolbar from '../preview/preview-toolbar';
import { cn } from '@/lib/utils';
import { useState } from 'react';
import type { ProjectFramework } from '@shared/lib';

const MonacoEditor = dynamic(() => import('./monaco-editor'), {
  ssr: false,
  loading: () => (
    <div className="flex h-full items-center justify-center bg-background">
      <p className="text-sm text-muted-foreground">Loading editor...</p>
    </div>
  ),
});

const SandpackPreviewPanel = dynamic(
  () => import('../preview/sandpack-preview'),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full items-center justify-center bg-background">
        <p className="text-sm text-muted-foreground">Loading preview...</p>
      </div>
    ),
  }
);

const AIChatPanel = dynamic(() => import('../ai/ai-chat-panel'), {
  ssr: false,
  loading: () => (
    <div className="flex h-full items-center justify-center bg-card">
      <p className="text-sm text-muted-foreground">Loading AI chat...</p>
    </div>
  ),
});

interface EditorLayoutProps {
  projectId: string;
  framework: ProjectFramework;
}

export default function EditorLayout({ projectId, framework }: EditorLayoutProps) {
  const isSidebarOpen = useEditorStore((s) => s.isSidebarOpen);
  const isPreviewOpen = useEditorStore((s) => s.isPreviewOpen);
  const isAIChatOpen = useEditorStore((s) => s.isAIChatOpen);

  const activeFilePath = useEditorStore((s) => s.activeFilePath);
  const openFiles = useEditorStore((s) => s.openFiles);
  const updateFileContent = useEditorStore((s) => s.updateFileContent);

  const [showConsole, setShowConsole] = useState(false);

  const activeFile = openFiles.find((f) => f.path === activeFilePath);

  return (
    <div className="flex h-full flex-col">
      <EditorToolbar />

      <div className="flex flex-1 overflow-hidden">
        {isSidebarOpen && (
          <div className="w-60 shrink-0 border-r border-border overflow-hidden">
            <FileExplorer />
          </div>
        )}

        <div className="flex flex-1 flex-col overflow-hidden">
          <div className={cn('flex-1 flex flex-col overflow-hidden', isPreviewOpen && 'h-1/2')}>
            <EditorTabs />

            <div className="flex-1 overflow-hidden">
              {activeFile ? (
                <MonacoEditor
                  filePath={activeFile.path}
                  content={activeFile.content}
                  onChange={(value) => updateFileContent(activeFile.path, value)}
                />
              ) : (
                <div className="flex h-full items-center justify-center bg-background">
                  <div className="text-center">
                    <p className="text-sm text-muted-foreground">
                      Select a file from the explorer to start editing
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Or generate code with AI using the chat panel →
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {isPreviewOpen && (
            <div className="h-1/2 border-t border-border overflow-hidden">
              <PreviewToolbar
                showConsole={showConsole}
                onToggleConsole={() => setShowConsole(!showConsole)}
              />
              <div className="h-[calc(100%-2rem)]">
                <SandpackPreviewPanel
                  framework={framework}
                  showConsole={showConsole}
                />
              </div>
            </div>
          )}
        </div>

        {isAIChatOpen && (
          <div className="w-80 shrink-0 border-l border-border overflow-hidden">
            <AIChatPanel projectId={projectId} />
          </div>
        )}
      </div>
    </div>
  );
}

'use client';

import { useMemo } from 'react';
import {
  SandpackProvider,
  SandpackPreview,
  SandpackConsole,
} from '@codesandbox/sandpack-react';
import { useEditorStore } from '@/stores/editor-store';
import { filesToSandpackFormat, getSandpackTemplate } from '@/lib/sandpack-utils';
import type { ProjectFramework } from '@shared/lib';

interface SandpackPreviewPanelProps {
  framework: ProjectFramework;
  showConsole?: boolean;
}

export default function SandpackPreviewPanel({
  framework,
  showConsole = false,
}: SandpackPreviewPanelProps) {
  const fileTree = useEditorStore((s) => s.fileTree);
  const sandpackFiles = useMemo(() => filesToSandpackFormat(fileTree), [fileTree]);
  const { template, customSetup } = useMemo(
    () => getSandpackTemplate(framework),
    [framework]
  );

  if (Object.keys(sandpackFiles).length === 0) {
    return (
      <div className="flex h-full items-center justify-center bg-background">
        <div className="text-center">
          <p className="text-sm text-muted-foreground">
            No files to preview.
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            Generate code with AI to see a live preview here.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full w-full">
      <SandpackProvider
        template={template}
        files={sandpackFiles}
        customSetup={customSetup}
        theme="dark"
        options={{
          recompileMode: 'delayed',
          recompileDelay: 500,
          showNavigator: false,
          showTabs: false,
          showLineNumbers: false,
        }}
      >
        <div className="flex h-full flex-col">
          <div className="flex-1 overflow-hidden">
            <SandpackPreview
              showNavigator={false}
              showRefreshButton={true}
              showOpenInCodeSandbox={false}
              style={{ height: '100%' }}
            />
          </div>

          {showConsole && (
            <div className="h-32 border-t border-border">
              <SandpackConsole
                showHeader={true}
                style={{ height: '100%' }}
              />
            </div>
          )}
        </div>
      </SandpackProvider>
    </div>
  );
}

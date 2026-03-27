'use client';

import { X, Circle } from 'lucide-react';
import { useEditorStore } from '@/stores/editor-store';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';

export default function EditorTabs() {
  const openFiles = useEditorStore((s) => s.openFiles);
  const activeFilePath = useEditorStore((s) => s.activeFilePath);
  const setActiveFile = useEditorStore((s) => s.setActiveFile);
  const closeFile = useEditorStore((s) => s.closeFile);

  if (openFiles.length === 0) {
    return (
      <div className="flex h-9 items-center border-b border-border bg-card px-3">
        <span className="text-xs text-muted-foreground">No files open</span>
      </div>
    );
  }

  return (
    <ScrollArea className="w-full">
      <div className="flex h-9 border-b border-border bg-card">
        {openFiles.map((file) => {
          const isActive = file.path === activeFilePath;
          const fileName = file.path.split('/').pop() || file.path;

          return (
            <button
              key={file.path}
              onClick={() => setActiveFile(file.path)}
              className={cn(
                'group flex h-full items-center gap-1.5 border-r border-border px-3 text-xs transition-colors',
                isActive
                  ? 'bg-background text-foreground'
                  : 'bg-card text-muted-foreground hover:bg-muted/50 hover:text-foreground'
              )}
            >
              {file.isDirty ? (
                <Circle className="h-2 w-2 fill-current text-orange-400" />
              ) : (
                <span className="w-2" />
              )}

              <span className="max-w-[120px] truncate">{fileName}</span>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  closeFile(file.path);
                }}
                className="ml-1 rounded-sm p-0.5 opacity-0 transition-opacity hover:bg-muted group-hover:opacity-100"
              >
                <X className="h-3 w-3" />
              </button>
            </button>
          );
        })}
      </div>
      <ScrollBar orientation="horizontal" />
    </ScrollArea>
  );
}

'use client';

import dynamic from 'next/dynamic';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Minus, Edit } from 'lucide-react';
import type { DiffResult } from '@/../../api/src/services/version-service';

const DiffEditor = dynamic(
  () => import('@monaco-editor/react').then((mod) => mod.DiffEditor),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full items-center justify-center bg-background">
        <p className="text-sm text-muted-foreground">Loading diff viewer...</p>
      </div>
    ),
  }
);

interface DiffViewerProps {
  diff: DiffResult | null;
  selectedFile: string | null;
  onSelectFile: (path: string) => void;
}

export default function DiffViewerComponent({
  diff,
  selectedFile,
  onSelectFile,
}: DiffViewerProps) {
  if (!diff) {
    return (
      <div className="flex h-full items-center justify-center bg-background">
        <p className="text-sm text-muted-foreground">
          Select two versions to compare
        </p>
      </div>
    );
  }

  const selectedChange = diff.changes.find((c) => c.path === selectedFile);

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-border bg-card px-3 py-2">
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">
            v{diff.version1.number} → v{diff.version2.number}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="text-[10px] text-green-400 border-green-400/30">
            <Plus className="mr-0.5 h-2.5 w-2.5" />
            {diff.stats.added} added
          </Badge>
          <Badge variant="outline" className="text-[10px] text-red-400 border-red-400/30">
            <Minus className="mr-0.5 h-2.5 w-2.5" />
            {diff.stats.removed} removed
          </Badge>
          <Badge variant="outline" className="text-[10px] text-yellow-400 border-yellow-400/30">
            <Edit className="mr-0.5 h-2.5 w-2.5" />
            {diff.stats.modified} modified
          </Badge>
        </div>
      </div>

      <div className="border-b border-border bg-card px-3 py-2">
        <Select value={selectedFile || ''} onValueChange={onSelectFile}>
          <SelectTrigger className="h-7 text-xs">
            <SelectValue placeholder="Select a file to compare" />
          </SelectTrigger>
          <SelectContent>
            {diff.changes.map((change) => (
              <SelectItem key={change.path} value={change.path} className="text-xs">
                <span className={
                  change.status === 'added'
                    ? 'text-green-400'
                    : change.status === 'removed'
                    ? 'text-red-400'
                    : 'text-yellow-400'
                }>
                  {change.status === 'added' ? '+' : change.status === 'removed' ? '-' : '~'}
                </span>
                {' '}{change.path}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex-1">
        {selectedChange ? (
          <DiffEditor
            original={selectedChange.oldContent || ''}
            modified={selectedChange.newContent || ''}
            language={getLanguageFromPath(selectedChange.path)}
            theme="vs-dark"
            options={{
              readOnly: true,
              renderSideBySide: true,
              fontSize: 13,
              minimap: { enabled: false },
              scrollBeyondLastLine: false,
            }}
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-background">
            <p className="text-sm text-muted-foreground">
              Select a file above to view changes
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function getLanguageFromPath(path: string): string {
  const ext = path.split('.').pop()?.toLowerCase() || '';
  const map: Record<string, string> = {
    ts: 'typescript', tsx: 'typescript',
    js: 'javascript', jsx: 'javascript',
    json: 'json', html: 'html', css: 'css',
    md: 'markdown', vue: 'html', svelte: 'html',
  };
  return map[ext] || 'plaintext';
}

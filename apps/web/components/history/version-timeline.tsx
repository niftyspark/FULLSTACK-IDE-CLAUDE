'use client';

import { Clock, RotateCcw, GitCompare, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { formatRelativeTime, cn } from '@/lib/utils';
import type { VersionSummary } from '@shared/lib';

interface VersionTimelineProps {
  versions: VersionSummary[];
  currentVersionId: string | null;
  onSelectVersion: (versionId: string) => void;
  onRestoreVersion: (versionId: string) => void;
  selectedVersionId: string | null;
}

export default function VersionTimeline({
  versions,
  currentVersionId,
  onSelectVersion,
  onRestoreVersion,
  selectedVersionId,
}: VersionTimelineProps) {
  const sortedVersions = [...versions].reverse();

  if (versions.length === 0) {
    return (
      <div className="flex h-full items-center justify-center p-8">
        <div className="text-center">
          <Clock className="mx-auto h-8 w-8 text-muted-foreground/50" />
          <p className="mt-2 text-sm text-muted-foreground">
            No versions yet
          </p>
          <p className="text-xs text-muted-foreground">
            Generate code with AI to create your first version.
          </p>
        </div>
      </div>
    );
  }

  return (
    <ScrollArea className="h-full">
      <div className="p-4">
        <h3 className="text-sm font-semibold mb-4">Version History</h3>

        <div className="relative space-y-0">
          <div className="absolute left-3 top-3 bottom-3 w-px bg-border" />

          {sortedVersions.map((version) => {
            const isCurrent = version.id === currentVersionId;
            const isSelected = version.id === selectedVersionId;

            return (
              <div
                key={version.id}
                className={cn(
                  'relative ml-8 rounded-lg border p-3 mb-3 cursor-pointer transition-all',
                  isSelected
                    ? 'border-purple-500/50 bg-purple-500/5'
                    : 'border-border hover:border-muted-foreground/30',
                  isCurrent && 'ring-1 ring-green-500/30'
                )}
                onClick={() => onSelectVersion(version.id)}
              >
                <div
                  className={cn(
                    'absolute -left-[29px] top-4 h-3 w-3 rounded-full border-2',
                    isCurrent
                      ? 'border-green-500 bg-green-500'
                      : 'border-muted-foreground bg-background'
                  )}
                />

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold">
                      v{version.number}
                    </span>
                    {isCurrent && (
                      <Badge variant="outline" className="text-[9px] text-green-500 border-green-500/30">
                        <Check className="mr-0.5 h-2 w-2" />
                        Current
                      </Badge>
                    )}
                  </div>
                  <span className="text-[10px] text-muted-foreground">
                    {formatRelativeTime(version.createdAt)}
                  </span>
                </div>

                <p className="mt-1 text-xs text-muted-foreground line-clamp-2">
                  {version.prompt}
                </p>

                {!isCurrent && (
                  <div className="mt-2 flex gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-6 text-[10px]"
                      onClick={(e) => {
                        e.stopPropagation();
                        onRestoreVersion(version.id);
                      }}
                    >
                      <RotateCcw className="mr-1 h-2.5 w-2.5" />
                      Restore
                    </Button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </ScrollArea>
  );
}

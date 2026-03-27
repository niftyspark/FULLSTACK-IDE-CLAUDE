'use client';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { RotateCcw } from 'lucide-react';
import type { VersionSummary } from '@shared/lib';

interface RestoreDialogProps {
  open: boolean;
  onClose: () => void;
  version: VersionSummary | null;
  onConfirm: () => void;
  isLoading: boolean;
}

export default function RestoreDialog({
  open,
  onClose,
  version,
  onConfirm,
  isLoading,
}: RestoreDialogProps) {
  if (!version) return null;

  return (
    <AlertDialog open={open} onOpenChange={onClose}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2">
            <RotateCcw className="h-4 w-4" />
            Restore Version {version.number}?
          </AlertDialogTitle>
          <AlertDialogDescription className="space-y-2">
            <p>
              This will replace your current project files with the files from
              version {version.number}.
            </p>
            <p className="text-sm">
              <strong>Don&apos;t worry:</strong> Your current state will be
              saved as a new version, so you can always go back.
            </p>
            <p className="text-xs text-muted-foreground mt-2">
              Restoring: &ldquo;{version.prompt}&rdquo;
            </p>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isLoading}>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm} disabled={isLoading}>
            {isLoading ? 'Restoring...' : 'Restore Version'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

'use client';

import { useState } from 'react';
import {
  RefreshCw,
  Smartphone,
  Tablet,
  Monitor,
  Terminal,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

const VIEWPORTS = [
  { id: 'mobile', label: 'Mobile', width: 375, icon: Smartphone },
  { id: 'tablet', label: 'Tablet', width: 768, icon: Tablet },
  { id: 'desktop', label: 'Desktop', width: 'full' as const, icon: Monitor },
] as const;

interface PreviewToolbarProps {
  showConsole: boolean;
  onToggleConsole: () => void;
  onRefresh?: () => void;
}

export default function PreviewToolbar({
  showConsole,
  onToggleConsole,
  onRefresh,
}: PreviewToolbarProps) {
  const [activeViewport, setActiveViewport] = useState<string>('desktop');

  return (
    <TooltipProvider delayDuration={300}>
      <div className="flex h-8 items-center justify-between border-b border-border bg-card px-2">
        <span className="text-xs font-semibold text-muted-foreground">
          Preview
        </span>

        <div className="flex items-center gap-0.5">
          {VIEWPORTS.map((viewport) => (
            <Tooltip key={viewport.id}>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className={cn(
                    'h-6 w-6',
                    activeViewport === viewport.id && 'bg-muted'
                  )}
                  onClick={() => setActiveViewport(viewport.id)}
                >
                  <viewport.icon className="h-3 w-3" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="text-xs">
                {viewport.label}
                {viewport.width !== 'full' && ` (${viewport.width}px)`}
              </TooltipContent>
            </Tooltip>
          ))}
        </div>

        <div className="flex items-center gap-0.5">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6"
                onClick={onRefresh}
              >
                <RefreshCw className="h-3 w-3" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom" className="text-xs">
              Refresh
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className={cn('h-6 w-6', showConsole && 'bg-muted')}
                onClick={onToggleConsole}
              >
                <Terminal className="h-3 w-3" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom" className="text-xs">
              Toggle Console
            </TooltipContent>
          </Tooltip>
        </div>
      </div>
    </TooltipProvider>
  );
}

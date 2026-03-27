'use client';

import {
  Save,
  Undo2,
  Redo2,
  Sparkles,
  Bug,
  MessageSquare,
  PanelLeftClose,
  PanelLeftOpen,
  PanelBottomClose,
  PanelBottomOpen,
  PanelRightClose,
  PanelRightOpen,
  Download,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { useEditorStore } from '@/stores/editor-store';

export default function EditorToolbar() {
  const isSidebarOpen = useEditorStore((s) => s.isSidebarOpen);
  const isPreviewOpen = useEditorStore((s) => s.isPreviewOpen);
  const isAIChatOpen = useEditorStore((s) => s.isAIChatOpen);
  const toggleSidebar = useEditorStore((s) => s.toggleSidebar);
  const togglePreview = useEditorStore((s) => s.togglePreview);
  const toggleAIChat = useEditorStore((s) => s.toggleAIChat);

  return (
    <TooltipProvider delayDuration={300}>
      <div className="flex h-10 items-center justify-between border-b border-border bg-card px-2">
        <div className="flex items-center gap-0.5">
          <ToolbarButton icon={Save} label="Save (Ctrl+S)" onClick={() => {}} />
          <ToolbarButton icon={Undo2} label="Undo (Ctrl+Z)" onClick={() => {}} />
          <ToolbarButton icon={Redo2} label="Redo (Ctrl+Y)" onClick={() => {}} />

          <Separator orientation="vertical" className="mx-1 h-5" />

          <ToolbarButton
            icon={Sparkles}
            label="Modify with AI"
            onClick={() => {}}
            className="text-purple-400 hover:text-purple-300"
          />
          <ToolbarButton
            icon={Bug}
            label="Fix with AI"
            onClick={() => {}}
            className="text-red-400 hover:text-red-300"
          />
          <ToolbarButton
            icon={MessageSquare}
            label="Explain Code"
            onClick={() => {}}
            className="text-blue-400 hover:text-blue-300"
          />

          <Separator orientation="vertical" className="mx-1 h-5" />

          <ToolbarButton icon={Download} label="Export Project" onClick={() => {}} />
        </div>

        <Badge variant="secondary" className="gap-1 text-xs">
          <Sparkles className="h-3 w-3" />
          Claude Sonnet 4.6
        </Badge>

        <div className="flex items-center gap-0.5">
          <ToolbarButton
            icon={isSidebarOpen ? PanelLeftClose : PanelLeftOpen}
            label={`${isSidebarOpen ? 'Hide' : 'Show'} Sidebar (Ctrl+B)`}
            onClick={toggleSidebar}
            active={isSidebarOpen}
          />
          <ToolbarButton
            icon={isPreviewOpen ? PanelBottomClose : PanelBottomOpen}
            label={`${isPreviewOpen ? 'Hide' : 'Show'} Preview (Ctrl+J)`}
            onClick={togglePreview}
            active={isPreviewOpen}
          />
          <ToolbarButton
            icon={isAIChatOpen ? PanelRightClose : PanelRightOpen}
            label={`${isAIChatOpen ? 'Hide' : 'Show'} AI Chat (Ctrl+Shift+A)`}
            onClick={toggleAIChat}
            active={isAIChatOpen}
          />
        </div>
      </div>
    </TooltipProvider>
  );
}

interface ToolbarButtonProps {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  onClick: () => void;
  active?: boolean;
  className?: string;
}

function ToolbarButton({
  icon: Icon,
  label,
  onClick,
  active,
  className,
}: ToolbarButtonProps) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className={`h-7 w-7 ${active ? 'bg-muted' : ''} ${className || ''}`}
          onClick={onClick}
        >
          <Icon className="h-3.5 w-3.5" />
        </Button>
      </TooltipTrigger>
      <TooltipContent side="bottom" className="text-xs">
        {label}
      </TooltipContent>
    </Tooltip>
  );
}

'use client';

import { useState, useMemo } from 'react';
import {
  ChevronRight,
  ChevronDown,
  File,
  Folder,
  FolderOpen,
  Search,
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useEditorStore } from '@/stores/editor-store';
import { getMonacoLanguage } from '@/lib/monaco-config';
import { cn } from '@/lib/utils';
import type { FileNode } from '@shared/lib';

function getFileColor(path: string): string {
  const ext = path.split('.').pop()?.toLowerCase() || '';
  const colorMap: Record<string, string> = {
    ts: 'text-blue-400',
    tsx: 'text-blue-400',
    js: 'text-yellow-400',
    jsx: 'text-yellow-400',
    json: 'text-yellow-600',
    html: 'text-orange-400',
    css: 'text-blue-300',
    scss: 'text-pink-400',
    md: 'text-gray-400',
    svg: 'text-green-400',
    png: 'text-green-400',
    env: 'text-gray-500',
    toml: 'text-gray-400',
    vue: 'text-green-500',
    svelte: 'text-orange-500',
  };
  return colorMap[ext] || 'text-gray-400';
}

interface TreeNode {
  name: string;
  path: string;
  type: 'file' | 'directory';
  content?: string;
  language?: string;
  children: TreeNode[];
}

function buildTree(files: FileNode[]): TreeNode[] {
  const root: TreeNode = { name: '', path: '', type: 'directory', children: [] };
  const fileNodes = files.filter((f) => f.type === 'file');

  for (const file of fileNodes) {
    const parts = file.path.split('/');
    let current = root;

    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];
      const isLast = i === parts.length - 1;
      const currentPath = parts.slice(0, i + 1).join('/');

      if (isLast) {
        current.children.push({
          name: part,
          path: file.path,
          type: 'file',
          content: file.content,
          language: file.language,
          children: [],
        });
      } else {
        let dir = current.children.find(
          (c) => c.name === part && c.type === 'directory'
        );
        if (!dir) {
          dir = {
            name: part,
            path: currentPath,
            type: 'directory',
            children: [],
          };
          current.children.push(dir);
        }
        current = dir;
      }
    }
  }

  function sortTree(nodes: TreeNode[]): TreeNode[] {
    return nodes
      .sort((a, b) => {
        if (a.type !== b.type) return a.type === 'directory' ? -1 : 1;
        return a.name.localeCompare(b.name);
      })
      .map((node) => ({
        ...node,
        children: sortTree(node.children),
      }));
  }

  return sortTree(root.children);
}

export default function FileExplorer() {
  const fileTree = useEditorStore((s) => s.fileTree);
  const activeFilePath = useEditorStore((s) => s.activeFilePath);
  const openFile = useEditorStore((s) => s.openFile);

  const [searchQuery, setSearchQuery] = useState('');
  const tree = useMemo(() => buildTree(fileTree), [fileTree]);

  const filteredTree = useMemo(() => {
    if (!searchQuery.trim()) return tree;

    const query = searchQuery.toLowerCase();

    function filterNodes(nodes: TreeNode[]): TreeNode[] {
      return nodes
        .map((node) => {
          if (node.type === 'file') {
            return node.name.toLowerCase().includes(query) ? node : null;
          }
          const filteredChildren = filterNodes(node.children);
          if (filteredChildren.length > 0) {
            return { ...node, children: filteredChildren };
          }
          return null;
        })
        .filter((n): n is TreeNode => n !== null);
    }

    return filterNodes(tree);
  }, [tree, searchQuery]);

  function handleFileClick(node: TreeNode) {
    if (node.type === 'file' && node.content !== undefined) {
      const language = getMonacoLanguage(node.path);
      openFile(node.path, node.content, language);
    }
  }

  return (
    <div className="flex h-full flex-col bg-card">
      <div className="flex items-center justify-between border-b border-border px-3 py-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Explorer
        </span>
      </div>

      <div className="border-b border-border p-2">
        <div className="relative">
          <Search className="absolute left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search files..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="h-7 pl-7 text-xs"
          />
        </div>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-1">
          {filteredTree.length === 0 ? (
            <p className="p-4 text-center text-xs text-muted-foreground">
              {fileTree.length === 0
                ? 'No files yet. Generate code with AI to get started.'
                : 'No files match your search.'}
            </p>
          ) : (
            filteredTree.map((node) => (
              <TreeNodeComponent
                key={node.path}
                node={node}
                depth={0}
                activeFilePath={activeFilePath}
                onFileClick={handleFileClick}
              />
            ))
          )}
        </div>
      </ScrollArea>
    </div>
  );
}

interface TreeNodeProps {
  node: TreeNode;
  depth: number;
  activeFilePath: string | null;
  onFileClick: (node: TreeNode) => void;
}

function TreeNodeComponent({ node, depth, activeFilePath, onFileClick }: TreeNodeProps) {
  const [isExpanded, setIsExpanded] = useState(depth < 2);

  const isActive = node.type === 'file' && node.path === activeFilePath;
  const paddingLeft = depth * 12 + 8;

  if (node.type === 'directory') {
    return (
      <div>
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className={cn(
            'flex w-full items-center gap-1 rounded-sm px-1 py-0.5 text-xs',
            'text-muted-foreground hover:bg-muted/50 hover:text-foreground',
            'transition-colors'
          )}
          style={{ paddingLeft }}
        >
          {isExpanded ? (
            <ChevronDown className="h-3.5 w-3.5 shrink-0" />
          ) : (
            <ChevronRight className="h-3.5 w-3.5 shrink-0" />
          )}
          {isExpanded ? (
            <FolderOpen className="h-3.5 w-3.5 shrink-0 text-blue-400" />
          ) : (
            <Folder className="h-3.5 w-3.5 shrink-0 text-blue-400" />
          )}
          <span className="truncate">{node.name}</span>
        </button>

        {isExpanded && (
          <div>
            {node.children.map((child) => (
              <TreeNodeComponent
                key={child.path}
                node={child}
                depth={depth + 1}
                activeFilePath={activeFilePath}
                onFileClick={onFileClick}
              />
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <button
      onClick={() => onFileClick(node)}
      className={cn(
        'flex w-full items-center gap-1 rounded-sm px-1 py-0.5 text-xs',
        'transition-colors',
        isActive
          ? 'bg-muted text-foreground'
          : 'text-muted-foreground hover:bg-muted/50 hover:text-foreground'
      )}
      style={{ paddingLeft: paddingLeft + 16 }}
    >
      <File className={cn('h-3.5 w-3.5 shrink-0', getFileColor(node.path))} />
      <span className="truncate">{node.name}</span>
    </button>
  );
}

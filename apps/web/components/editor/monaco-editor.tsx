'use client';

import { useRef, useCallback, useEffect } from 'react';
import Editor, { loader, type OnMount } from '@monaco-editor/react';
import type { editor } from 'monaco-editor';
import { CUSTOM_DARK_THEME, DEFAULT_EDITOR_OPTIONS, getMonacoLanguage } from '@/lib/monaco-config';
import { useEditorStore } from '@/stores/editor-store';
import { Skeleton } from '@/components/ui/skeleton';

interface MonacoEditorProps {
  filePath: string;
  content: string;
  onChange?: (value: string) => void;
  readOnly?: boolean;
  height?: string;
}

export default function MonacoEditorComponent({
  filePath,
  content,
  onChange,
  readOnly = false,
  height = '100%',
}: MonacoEditorProps) {
  const editorRef = useRef<editor.IStandaloneCodeEditor | null>(null);
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);

  const markFileSaved = useEditorStore((s) => s.markFileSaved);
  const updateFileInTree = useEditorStore((s) => s.updateFileInTree);

  const language = getMonacoLanguage(filePath);

  const handleEditorMount: OnMount = useCallback(
    (editor, monaco) => {
      editorRef.current = editor;

      monaco.editor.defineTheme('app-dark', CUSTOM_DARK_THEME);
      monaco.editor.setTheme('app-dark');

      editor.addAction({
        id: 'save-file',
        label: 'Save File',
        keybindings: [monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS],
        run: () => {
          const currentContent = editor.getValue();
          markFileSaved(filePath);
          updateFileInTree(filePath, currentContent);
          console.log(`[SAVE] ${filePath}`);
        },
      });

      editor.focus();
    },
    [filePath, markFileSaved, updateFileInTree]
  );

  const handleChange = useCallback(
    (value: string | undefined) => {
      if (!value || !onChange) return;

      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }

      debounceTimerRef.current = setTimeout(() => {
        onChange(value);
      }, 300);
    },
    [onChange]
  );

  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  return (
    <Editor
      height={height}
      language={language}
      value={content}
      onChange={handleChange}
      onMount={handleEditorMount}
      theme="app-dark"
      options={{
        ...DEFAULT_EDITOR_OPTIONS,
        readOnly,
      }}
      loading={
        <div className="flex h-full w-full flex-col gap-2 p-4">
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-4 w-5/6" />
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-4 w-4/5" />
          <Skeleton className="h-4 w-1/3" />
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
        </div>
      }
    />
  );
}

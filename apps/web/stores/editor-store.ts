import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { FileNode } from '@shared/lib';

interface OpenFile {
  path: string;
  content: string;
  language: string;
  isDirty: boolean;
  savedContent: string;
}

interface EditorState {
  openFiles: OpenFile[];
  activeFilePath: string | null;
  fileTree: FileNode[];
  isSidebarOpen: boolean;
  isPreviewOpen: boolean;
  isAIChatOpen: boolean;
  setFileTree: (files: FileNode[]) => void;
  openFile: (path: string, content: string, language: string) => void;
  closeFile: (path: string) => void;
  closeAllFiles: () => void;
  closeOtherFiles: (path: string) => void;
  setActiveFile: (path: string) => void;
  updateFileContent: (path: string, content: string) => void;
  markFileSaved: (path: string) => void;
  toggleSidebar: () => void;
  togglePreview: () => void;
  toggleAIChat: () => void;
  getFileContent: (path: string) => string | undefined;
  updateFileInTree: (path: string, content: string) => void;
}

export const useEditorStore = create<EditorState>()(
  persist(
    (set, get) => ({
      openFiles: [],
      activeFilePath: null,
      fileTree: [],
      isSidebarOpen: true,
      isPreviewOpen: true,
      isAIChatOpen: true,

      setFileTree: (files) => {
        set({ fileTree: files });
      },

      openFile: (path, content, language) => {
        const { openFiles } = get();
        const existingFile = openFiles.find((f) => f.path === path);

        if (existingFile) {
          set({ activeFilePath: path });
        } else {
          const newFile: OpenFile = {
            path,
            content,
            language,
            isDirty: false,
            savedContent: content,
          };

          set({
            openFiles: [...openFiles, newFile],
            activeFilePath: path,
          });
        }
      },

      closeFile: (path) => {
        const { openFiles, activeFilePath } = get();
        const updatedFiles = openFiles.filter((f) => f.path !== path);
        let newActiveFile = activeFilePath;
        if (activeFilePath === path) {
          const closedIndex = openFiles.findIndex((f) => f.path === path);
          if (updatedFiles.length > 0) {
            const newIndex = Math.min(closedIndex, updatedFiles.length - 1);
            newActiveFile = updatedFiles[newIndex].path;
          } else {
            newActiveFile = null;
          }
        }
        set({
          openFiles: updatedFiles,
          activeFilePath: newActiveFile,
        });
      },

      closeAllFiles: () => {
        set({ openFiles: [], activeFilePath: null });
      },

      closeOtherFiles: (path) => {
        const { openFiles } = get();
        const keepFile = openFiles.find((f) => f.path === path);
        set({
          openFiles: keepFile ? [keepFile] : [],
          activeFilePath: keepFile ? path : null,
        });
      },

      setActiveFile: (path) => {
        set({ activeFilePath: path });
      },

      updateFileContent: (path, content) => {
        const { openFiles } = get();
        const updatedFiles = openFiles.map((f) => {
          if (f.path === path) {
            return {
              ...f,
              content,
              isDirty: content !== f.savedContent,
            };
          }
          return f;
        });
        set({ openFiles: updatedFiles });
      },

      markFileSaved: (path) => {
        const { openFiles } = get();
        const updatedFiles = openFiles.map((f) => {
          if (f.path === path) {
            return {
              ...f,
              isDirty: false,
              savedContent: f.content,
            };
          }
          return f;
        });
        set({ openFiles: updatedFiles });
      },

      toggleSidebar: () => {
        set((state) => ({ isSidebarOpen: !state.isSidebarOpen }));
      },

      togglePreview: () => {
        set((state) => ({ isPreviewOpen: !state.isPreviewOpen }));
      },

      toggleAIChat: () => {
        set((state) => ({ isAIChatOpen: !state.isAIChatOpen }));
      },

      getFileContent: (path) => {
        const { fileTree } = get();
        const file = fileTree.find((f) => f.path === path && f.type === 'file');
        return file?.content;
      },

      updateFileInTree: (path, content) => {
        const { fileTree } = get();
        const updatedTree = fileTree.map((f) => {
          if (f.path === path && f.type === 'file') {
            return { ...f, content, size: new TextEncoder().encode(content).length };
          }
          return f;
        });
        set({ fileTree: updatedTree });
      },
    }),
    {
      name: 'editor-state',
      partialize: (state) => ({
        isSidebarOpen: state.isSidebarOpen,
        isPreviewOpen: state.isPreviewOpen,
        isAIChatOpen: state.isAIChatOpen,
      }),
    }
  )
);

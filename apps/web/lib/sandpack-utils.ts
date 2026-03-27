import type { SandpackFiles } from '@codesandbox/sandpack-react';
import type { FileNode, ProjectFramework } from '@shared/lib';

export function filesToSandpackFormat(files: FileNode[]): SandpackFiles {
  const sandpackFiles: SandpackFiles = {};

  for (const file of files) {
    if (file.type === 'file' && file.content) {
      const sandpackPath = file.path.startsWith('/')
        ? file.path
        : `/${file.path}`;

      sandpackFiles[sandpackPath] = {
        code: file.content,
      };
    }
  }

  return sandpackFiles;
}

export function getSandpackTemplate(framework: ProjectFramework): {
  template: 'react-ts' | 'vanilla-ts' | 'vue-ts' | 'static';
  customSetup?: {
    dependencies?: Record<string, string>;
    entry?: string;
  };
} {
  switch (framework) {
    case 'react':
      return {
        template: 'react-ts',
        customSetup: {
          dependencies: {
            react: '^19.0.0',
            'react-dom': '^19.0.0',
          },
        },
      };

    case 'nextjs':
      return {
        template: 'react-ts',
        customSetup: {
          dependencies: {
            react: '^19.0.0',
            'react-dom': '^19.0.0',
          },
        },
      };

    case 'vue':
      return {
        template: 'vue-ts',
      };

    case 'svelte':
      return {
        template: 'static',
      };

    case 'vanilla':
      return {
        template: 'vanilla-ts',
      };

    default:
      return {
        template: 'react-ts',
      };
  }
}

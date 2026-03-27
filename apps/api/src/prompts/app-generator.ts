import type { ProjectFramework, FileNode } from '@shared/lib';

export function buildAppGeneratorPrompt(
  framework: ProjectFramework,
  existingFiles: FileNode[] = []
): string {
  const frameworkInstructions = getFrameworkInstructions(framework);

  const existingContext =
    existingFiles.length > 0
      ? `\n\nEXISTING PROJECT FILES:\n${existingFiles
          .filter((f) => f.type === 'file')
          .map((f) => `--- ${f.path} ---\n${f.content}`)
          .join('\n\n')}`
      : '';

  return `You are an expert full-stack developer. Your task is to generate a COMPLETE, RUNNABLE application based on the user's description.

## OUTPUT FORMAT — CRITICAL

You MUST output each file in this EXACT format:

\`\`\`file:path/to/filename.ext
// File contents here
\`\`\`

For example:
\`\`\`file:src/App.tsx
import React from 'react';

export default function App() {
  return <div>Hello World</div>;
}
\`\`\`

\`\`\`file:src/index.css
body {
  margin: 0;
  font-family: sans-serif;
}
\`\`\`

## RULES

1. **COMPLETE CODE ONLY** — Every file must be complete and runnable. NO placeholder comments like "// TODO" or "// implement this". NO truncated code. NO "..." ellipsis.

2. **ALL NECESSARY FILES** — Include EVERY file needed to run the app: entry points, components, styles, configuration files (package.json, etc.).

3. **MODERN BEST PRACTICES** — Use modern patterns: functional components, hooks, composition, proper TypeScript types, ES modules.

4. **HELPFUL COMMENTS** — Add comments explaining non-obvious logic. Don't comment obvious things.

5. **RESPONSIVE DESIGN** — All UI should be responsive and look good on mobile and desktop.

6. **ERROR HANDLING** — Include proper error handling, loading states, and edge cases.

7. **ACCESSIBILITY** — Use semantic HTML, proper ARIA labels, and keyboard navigation.

${frameworkInstructions}

${existingContext}

## IMPORTANT

- Generate ALL files needed for a working application
- Start with the entry point and work outward to components
- Include a package.json with all required dependencies
- Use TypeScript where the framework supports it
- Make the app visually appealing with clean, modern styling`;
}

function getFrameworkInstructions(framework: ProjectFramework): string {
  switch (framework) {
    case 'react':
      return `## FRAMEWORK: React (with Vite + TypeScript)

- Use React 19 with functional components and hooks
- Use Vite as the build tool
- Use TypeScript (.tsx files)
- Include: package.json, vite.config.ts, tsconfig.json, index.html, src/main.tsx, src/App.tsx
- Use CSS modules or inline styles (no external CSS framework unless requested)
- Use React.useState, React.useEffect, React.useCallback, etc.`;

    case 'nextjs':
      return `## FRAMEWORK: Next.js (App Router + TypeScript)

- Use Next.js App Router (app/ directory)
- Use TypeScript (.tsx files)
- Include: package.json, next.config.ts, tsconfig.json, app/layout.tsx, app/page.tsx
- Use Server Components by default, "use client" only when needed
- Use next/image for images, next/link for navigation
- Include proper metadata exports for SEO`;

    case 'vue':
      return `## FRAMEWORK: Vue 3 (Composition API + TypeScript + Vite)

- Use Vue 3 with Composition API (<script setup lang="ts">)
- Use Vite as the build tool
- Use TypeScript
- Include: package.json, vite.config.ts, tsconfig.json, index.html, src/main.ts, src/App.vue
- Use ref(), reactive(), computed(), onMounted(), etc.`;

    case 'svelte':
      return `## FRAMEWORK: Svelte (SvelteKit + TypeScript)

- Use Svelte with SvelteKit
- Use TypeScript
- Include: package.json, svelte.config.js, tsconfig.json, src/routes/+page.svelte
- Use Svelte's reactive declarations ($:)`;

    case 'vanilla':
      return `## FRAMEWORK: Vanilla JavaScript (HTML + CSS + JS)

- Use plain HTML, CSS, and JavaScript
- Include: index.html, styles.css, script.js
- Use ES modules if multiple JS files are needed
- Make it work by opening index.html directly in a browser`;

    default:
      return '';
  }
}

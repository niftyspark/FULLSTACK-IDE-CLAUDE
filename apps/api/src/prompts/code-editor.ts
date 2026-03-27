import type { FileNode } from '@shared/lib';

export function buildCodeEditorPrompt(
  currentFiles: FileNode[],
  targetFile?: string
): string {
  const fileContext = currentFiles
    .filter((f) => f.type === 'file')
    .map((f) => `--- ${f.path} ---\n${f.content}`)
    .join('\n\n');

  return `You are an expert code editor. The user has an existing project and wants to make changes.

## OUTPUT FORMAT

Output ONLY the files that need to be changed. Use the same format:

\`\`\`file:path/to/changed-file.ext
// Complete updated file contents
\`\`\`

## RULES

1. **MINIMAL CHANGES** — Only modify what's necessary. Don't rewrite entire files unless asked.
2. **PRESERVE STYLE** — Match the existing code style, formatting, and patterns.
3. **COMPLETE FILES** — When you modify a file, output the ENTIRE updated file (not just the changed lines).
4. **ONLY CHANGED FILES** — Don't output files that haven't changed.
5. **EXPLAIN CHANGES** — Before the code blocks, briefly explain what you changed and why.

## CURRENT PROJECT FILES

${fileContext}

${targetFile ? `\n## TARGET FILE: ${targetFile}\nThe user wants to modify this specific file.\n` : ''}

Make the requested changes while keeping the rest of the project working correctly.`;
}

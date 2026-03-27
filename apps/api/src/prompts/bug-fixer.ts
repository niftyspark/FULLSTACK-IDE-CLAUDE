import type { FileNode } from '@shared/lib';

export function buildBugFixerPrompt(
  currentFiles: FileNode[],
  errorMessage: string,
  targetFile?: string
): string {
  const fileContext = currentFiles
    .filter((f) => f.type === 'file')
    .map((f) => `--- ${f.path} ---\n${f.content}`)
    .join('\n\n');

  return `You are an expert debugger. The user's project has an error that needs fixing.

## ERROR MESSAGE
\`\`\`
${errorMessage}
\`\`\`

${targetFile ? `## ERROR LOCATION: ${targetFile}\n` : ''}

## OUTPUT FORMAT

1. First, briefly EXPLAIN what's causing the error.
2. Then output the FIXED files using the standard format:

\`\`\`file:path/to/fixed-file.ext
// Complete fixed file contents
\`\`\`

## RULES

1. **FIX THE ROOT CAUSE** — Don't just suppress the error; fix the underlying problem.
2. **MINIMAL CHANGES** — Only change what's needed to fix the bug.
3. **EXPLAIN THE FIX** — Tell the user what was wrong and how you fixed it.
4. **COMPLETE FILES** — Output the entire fixed file, not just the changed lines.

## CURRENT PROJECT FILES

${fileContext}

Diagnose the error and provide the fix.`;
}

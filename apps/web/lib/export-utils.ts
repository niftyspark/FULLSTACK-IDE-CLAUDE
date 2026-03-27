import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import type { FileNode } from '@shared/lib';

export function triggerDownload(url: string, filename: string): void {
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export async function exportProjectAsZip(
  files: FileNode[],
  projectName: string
): Promise<void> {
  const zip = new JSZip();

  for (const file of files) {
    if (file.type === 'file' && file.content) {
      zip.file(file.path, file.content);
    }
  }

  const blob = await zip.generateAsync({
    type: 'blob',
    compression: 'DEFLATE',
    compressionOptions: { level: 6 },
  });

  const sanitizedName = projectName.replace(/[^a-zA-Z0-9-_]/g, '-').toLowerCase();
  saveAs(blob, `${sanitizedName}.zip`);
}

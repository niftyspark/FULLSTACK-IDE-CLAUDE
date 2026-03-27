'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import { Loader2 } from 'lucide-react';
import { useEditorStore } from '@/stores/editor-store';
import { useAIStore } from '@/stores/ai-store';
import type { ProjectRecord } from '@shared/lib';

const EditorLayout = dynamic(
  () => import('@/components/editor/editor-layout'),
  {
    ssr: false,
    loading: () => <ProjectLoadingScreen />,
  }
);

export default function ProjectBuilderPage() {
  const params = useParams();
  const router = useRouter();
  const projectId = params.projectId as string;

  const [project, setProject] = useState<ProjectRecord | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const setFileTree = useEditorStore((s) => s.setFileTree);
  const setMessages = useAIStore((s) => s.setMessages);

  useEffect(() => {
    async function loadProject() {
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8787';

        const projectRes = await fetch(`${apiUrl}/api/v1/projects/${projectId}`, {
          headers: { 'Content-Type': 'application/json' },
        });

        if (!projectRes.ok) {
          if (projectRes.status === 404) {
            setError('Project not found');
            return;
          }
          throw new Error('Failed to load project');
        }

        const projectData = await projectRes.json();
        setProject(projectData.data.project);

        const filesRes = await fetch(
          `${apiUrl}/api/v1/projects/${projectId}/files`,
          { headers: { 'Content-Type': 'application/json' } }
        );

        if (filesRes.ok) {
          const filesData = await filesRes.json();
          setFileTree(filesData.data?.files || []);
        }

        setIsLoading(false);
      } catch (err) {
        console.error('Failed to load project:', err);
        setError('Failed to load project. Please try again.');
        setIsLoading(false);
      }
    }

    loadProject();
  }, [projectId, setFileTree, setMessages]);

  if (isLoading) {
    return <ProjectLoadingScreen />;
  }

  if (error) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="text-center">
          <p className="text-lg font-semibold text-destructive">{error}</p>
          <button
            onClick={() => router.push('/projects')}
            className="mt-4 text-sm text-muted-foreground hover:text-foreground"
          >
            ← Back to Projects
          </button>
        </div>
      </div>
    );
  }

  if (!project) return null;

  return (
    <div className="h-[calc(100vh-4rem)]">
      <EditorLayout
        projectId={project.id}
        framework={project.framework}
      />
    </div>
  );
}

function ProjectLoadingScreen() {
  return (
    <div className="flex h-[calc(100vh-4rem)] items-center justify-center">
      <div className="text-center">
        <Loader2 className="mx-auto h-8 w-8 animate-spin text-purple-500" />
        <p className="mt-4 text-sm text-muted-foreground">
          Loading project...
        </p>
      </div>
    </div>
  );
}

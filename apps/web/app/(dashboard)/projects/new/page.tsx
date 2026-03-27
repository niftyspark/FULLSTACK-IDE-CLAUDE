'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Sparkles,
  ArrowLeft,
  ArrowRight,
  Check,
  Loader2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { FRAMEWORKS } from '@shared/lib';
import { cn } from '@/lib/utils';

const TOTAL_STEPS = 3;

export default function NewProjectPage() {
  const router = useRouter();

  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [framework, setFramework] = useState<string>('react');
  const [prompt, setPrompt] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  async function handleCreate() {
    setIsCreating(true);

    try {
      await new Promise((resolve) => setTimeout(resolve, 1500));
      router.push('/projects');
    } catch (err) {
      console.error('Failed to create project:', err);
      setIsCreating(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-8 animate-fade-in">
      <div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.back()}
          className="mb-4"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>
        <h1 className="text-3xl font-bold">Create New Project</h1>
        <p className="mt-1 text-muted-foreground">
          Step {step} of {TOTAL_STEPS}
        </p>
      </div>

      <div className="flex gap-2">
        {Array.from({ length: TOTAL_STEPS }, (_, i) => (
          <div
            key={i}
            className={cn(
              'h-2 flex-1 rounded-full transition-colors',
              i + 1 <= step ? 'bg-purple-500' : 'bg-muted'
            )}
          />
        ))}
      </div>

      {step === 1 && (
        <Card>
          <CardContent className="space-y-6 p-6">
            <div>
              <h2 className="text-xl font-semibold">Name your project</h2>
              <p className="text-sm text-muted-foreground">
                Give your project a name and optional description.
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <Label htmlFor="name">Project Name *</Label>
                <Input
                  id="name"
                  placeholder="My Awesome App"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1"
                />
              </div>

              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  placeholder="A brief description of what this project does..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="mt-1"
                  rows={3}
                />
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {step === 2 && (
        <Card>
          <CardContent className="space-y-6 p-6">
            <div>
              <h2 className="text-xl font-semibold">Choose a framework</h2>
              <p className="text-sm text-muted-foreground">
                Select the technology for your project.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {FRAMEWORKS.map((fw) => (
                <button
                  key={fw.id}
                  onClick={() => setFramework(fw.id)}
                  className={cn(
                    'flex items-center gap-3 rounded-lg border p-4 text-left transition-all',
                    framework === fw.id
                      ? 'border-purple-500 bg-purple-500/10'
                      : 'border-border hover:border-muted-foreground/50'
                  )}
                >
                  <span className="text-2xl">{fw.icon}</span>
                  <div>
                    <p className="font-medium">{fw.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {fw.description}
                    </p>
                  </div>
                  {framework === fw.id && (
                    <Check className="ml-auto h-4 w-4 text-purple-500" />
                  )}
                </button>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {step === 3 && (
        <Card>
          <CardContent className="space-y-6 p-6">
            <div>
              <h2 className="text-xl font-semibold">Describe your app</h2>
              <p className="text-sm text-muted-foreground">
                Tell the AI what you want to build. Be as detailed as possible.
              </p>
            </div>

            <Badge variant="secondary" className="gap-1">
              <Sparkles className="h-3 w-3" />
              Claude Sonnet 4.6 · 3 credits
            </Badge>

            <Textarea
              placeholder="Build a todo app with drag-and-drop support, dark mode, and local storage persistence. Include categories, due dates, and priority levels..."
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              rows={6}
              className="text-base"
            />

            <div>
              <p className="mb-2 text-sm text-muted-foreground">
                Or try one of these:
              </p>
              <div className="flex flex-wrap gap-2">
                {[
                  'Build a todo app with drag and drop',
                  'Create a dashboard with charts',
                  'Make a blog with markdown',
                  'Build a weather app',
                ].map((suggestion) => (
                  <Button
                    key={suggestion}
                    variant="outline"
                    size="sm"
                    onClick={() => setPrompt(suggestion)}
                    className="text-xs"
                  >
                    {suggestion}
                  </Button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="flex justify-between">
        <Button
          variant="outline"
          onClick={() => setStep((s) => Math.max(1, s - 1))}
          disabled={step === 1}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>

        {step < TOTAL_STEPS ? (
          <Button
            onClick={() => setStep((s) => Math.min(TOTAL_STEPS, s + 1))}
            disabled={step === 1 && !name.trim()}
          >
            Next
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        ) : (
          <Button
            onClick={handleCreate}
            disabled={isCreating || !prompt.trim()}
          >
            {isCreating ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Creating...
              </>
            ) : (
              <>
                <Sparkles className="mr-2 h-4 w-4" />
                Create & Generate
              </>
            )}
          </Button>
        )}
      </div>
    </div>
  );
}

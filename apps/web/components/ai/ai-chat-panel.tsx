'use client';

import { useRef, useEffect, useState } from 'react';
import { Sparkles, User, Square, Send, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useAIStore } from '@/stores/ai-store';
import { useAIStream } from '@/hooks/use-ai-stream';
import { cn } from '@/lib/utils';
import { CREDIT_COSTS } from '@shared/lib';

interface AIChatPanelProps {
  projectId: string;
}

const PROMPT_SUGGESTIONS = [
  'Add a dark mode toggle',
  'Make it responsive for mobile',
  'Add form validation',
  'Improve the styling',
  'Add loading states',
  'Fix accessibility issues',
];

export default function AIChatPanel({ projectId }: AIChatPanelProps) {
  const messages = useAIStore((s) => s.messages);
  const isStreaming = useAIStore((s) => s.isStreaming);
  const streamingContent = useAIStore((s) => s.streamingContent);

  const { startStream, stopStream, isStreaming: aiIsStreaming, content, status, error } =
    useAIStream();

  const [inputValue, setInputValue] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, content]);

  async function handleSend() {
    const prompt = inputValue.trim();
    if (!prompt || aiIsStreaming) return;

    setInputValue('');

    useAIStore.getState().addMessage({
      id: crypto.randomUUID(),
      role: 'user',
      content: prompt,
      timestamp: new Date().toISOString(),
    });

    try {
      await startStream('/api/v1/ai/generate', {
        projectId,
        prompt,
      });
    } catch (err) {
      console.error('Stream failed:', err);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      handleSend();
    }
  }

  return (
    <div className="flex h-full flex-col bg-card">
      <div className="flex items-center justify-between border-b border-border px-3 py-2">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-purple-400" />
          <span className="text-xs font-semibold">AI Chat</span>
        </div>
        <Badge variant="secondary" className="text-[10px]">
          Claude Sonnet 4.6
        </Badge>
      </div>

      <ScrollArea className="flex-1" ref={scrollRef}>
        <div className="space-y-4 p-3">
          {messages.length === 0 && !aiIsStreaming && (
            <div className="space-y-3 py-8">
              <div className="text-center">
                <Sparkles className="mx-auto h-8 w-8 text-purple-400/50" />
                <p className="mt-2 text-sm text-muted-foreground">
                  Ask AI to modify your code
                </p>
              </div>

              <div className="space-y-2">
                {PROMPT_SUGGESTIONS.map((suggestion) => (
                  <button
                    key={suggestion}
                    onClick={() => setInputValue(suggestion)}
                    className="w-full rounded-lg border border-border p-2 text-left text-xs text-muted-foreground transition-colors hover:border-muted-foreground/50 hover:text-foreground"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((message) => (
            <div key={message.id} className="space-y-1">
              <div className="flex items-center gap-1.5">
                {message.role === 'user' ? (
                  <User className="h-3.5 w-3.5 text-blue-400" />
                ) : (
                  <Sparkles className="h-3.5 w-3.5 text-purple-400" />
                )}
                <span className="text-xs font-medium">
                  {message.role === 'user' ? 'You' : 'Claude Sonnet 4.6'}
                </span>
                {message.creditsUsed && (
                  <Badge variant="outline" className="text-[9px]">
                    {message.creditsUsed} credits
                  </Badge>
                )}
              </div>
              <div
                className={cn(
                  'rounded-lg p-3 text-xs leading-relaxed',
                  message.role === 'user'
                    ? 'bg-muted/50'
                    : 'bg-purple-500/5 border border-purple-500/10'
                )}
              >
                <pre className="whitespace-pre-wrap font-sans">
                  {message.content}
                </pre>
              </div>
            </div>
          ))}

          {aiIsStreaming && content && (
            <div className="space-y-1">
              <div className="flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-purple-400 animate-pulse" />
                <span className="text-xs font-medium">Claude Sonnet 4.6</span>
                <span className="text-[10px] text-muted-foreground">
                  {status}
                </span>
              </div>
              <div className="rounded-lg border border-purple-500/10 bg-purple-500/5 p-3 text-xs leading-relaxed">
                <pre className="whitespace-pre-wrap font-sans">{content}</pre>
                <span className="inline-block h-4 w-1 animate-pulse bg-purple-400" />
              </div>
            </div>
          )}

          {error && (
            <div className="rounded-lg border border-red-500/20 bg-red-500/5 p-3 text-xs text-red-400">
              {error}
            </div>
          )}
        </div>
      </ScrollArea>

      <div className="border-t border-border p-3 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[10px] text-muted-foreground">
            Cost: {CREDIT_COSTS.APP_GENERATION} credits
          </span>
          <span className="text-[10px] text-muted-foreground">
            Ctrl+Enter to send
          </span>
        </div>

        <div className="flex gap-2">
          <Textarea
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Describe changes or ask a question..."
            className="min-h-[60px] resize-none text-xs"
            disabled={aiIsStreaming}
          />
        </div>

        <Button
          size="sm"
          className="w-full"
          onClick={aiIsStreaming ? stopStream : handleSend}
          disabled={!aiIsStreaming && !inputValue.trim()}
        >
          {aiIsStreaming ? (
            <>
              <Square className="mr-2 h-3 w-3" />
              Stop Generating
            </>
          ) : (
            <>
              <Send className="mr-2 h-3 w-3" />
              Send
            </>
          )}
        </Button>
      </div>
    </div>
  );
}

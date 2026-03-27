'use client';

import { useState, useCallback, useRef } from 'react';
import type { SSETokenEvent, SSEStatusEvent, SSEDoneEvent, SSEErrorEvent } from '@shared/lib';

interface AIStreamState {
  startStream: (endpoint: string, body: Record<string, unknown>) => Promise<void>;
  stopStream: () => void;
  isStreaming: boolean;
  content: string;
  status: string;
  error: string | null;
  result: SSEDoneEvent | null;
}

export function useAIStream(): AIStreamState {
  const [isStreaming, setIsStreaming] = useState(false);
  const [content, setContent] = useState('');
  const [status, setStatus] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SSEDoneEvent | null>(null);

  const abortControllerRef = useRef<AbortController | null>(null);

  const stopStream = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsStreaming(false);
  }, []);

  const startStream = useCallback(
    async (endpoint: string, body: Record<string, unknown>) => {
      setContent('');
      setStatus('Connecting...');
      setError(null);
      setResult(null);
      setIsStreaming(true);

      const abortController = new AbortController();
      abortControllerRef.current = abortController;

      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8787';

      try {
        const response = await fetch(`${apiUrl}${endpoint}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(body),
          signal: abortController.signal,
        });

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        if (!response.body) {
          throw new Error('No response body');
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';

          for (const line of lines) {
            const trimmed = line.trim();

            if (trimmed.startsWith('event: ')) {
              continue;
            }

            if (trimmed.startsWith('data: ')) {
              const data = trimmed.slice(6);

              try {
                const parsed = JSON.parse(data);

                if ('content' in parsed && 'type' in parsed) {
                  const tokenEvent = parsed as SSETokenEvent;
                  setContent((prev) => prev + tokenEvent.content);
                } else if ('status' in parsed && 'message' in parsed) {
                  const statusEvent = parsed as SSEStatusEvent;
                  setStatus(statusEvent.message);
                } else if ('versionId' in parsed) {
                  const doneEvent = parsed as SSEDoneEvent;
                  setResult(doneEvent);
                  setStatus('Complete!');
                  setIsStreaming(false);
                } else if ('code' in parsed && !('versionId' in parsed)) {
                  const errorEvent = parsed as SSEErrorEvent;
                  setError(errorEvent.message);
                  setIsStreaming(false);
                }
              } catch {
              }
            }
          }
        }

        setIsStreaming(false);
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') {
          setStatus('Cancelled');
        } else {
          setError(err instanceof Error ? err.message : 'Stream failed');
        }
        setIsStreaming(false);
      }
    },
    []
  );

  return {
    startStream,
    stopStream,
    isStreaming,
    content,
    status,
    error,
    result,
  };
}

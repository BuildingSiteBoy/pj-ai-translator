'use client';

import { useState, useCallback } from 'react';
import type { TranslateRequest, TranslationResult } from '@/types';

interface UseTranslationReturn {
  isLoading: boolean;
  isStreaming: boolean;
  streamingText: string;
  result: TranslationResult | null;
  error: string | null;
  translate: (params: TranslateRequest) => Promise<void>;
  clearError: () => void;
  clearResult: () => void;
}

function parseSSEEvent(line: string): { event: string; data: string } | null {
  const eventMatch = line.match(/^event:\s*(.+)$/m);
  const dataMatch = line.match(/^data:\s*(.+)$/m);
  if (eventMatch && dataMatch) {
    return { event: eventMatch[1].trim(), data: dataMatch[1].trim() };
  }
  return null;
}

export function useTranslation(): UseTranslationReturn {
  const [isLoading, setIsLoading] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingText, setStreamingText] = useState('');
  const [result, setResult] = useState<TranslationResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const clearError = useCallback(() => setError(null), []);
  const clearResult = useCallback(() => {
    setResult(null);
    setStreamingText('');
  }, []);

  const translate = useCallback(async (params: TranslateRequest) => {
    setIsLoading(true);
    setIsStreaming(false);
    setStreamingText('');
    setResult(null);
    setError(null);

    try {
      const response = await fetch('/api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      });

      if (!response.ok) {
        let errorMessage = '翻译请求失败，请重试';
        try {
          const errorData = await response.json();
          if (errorData.error) {
            errorMessage = errorData.error;
          }
        } catch {
          // ignore JSON parse error, use default message
        }
        setError(errorMessage);
        setIsLoading(false);
        return;
      }

      const reader = response.body?.getReader();
      if (!reader) {
        setError('无法读取响应流');
        setIsLoading(false);
        return;
      }

      setIsStreaming(true);
      setIsLoading(false);

      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });

        // SSE events are separated by double newlines
        const parts = buffer.split('\n\n');
        // Keep the last incomplete part in the buffer
        buffer = parts.pop() || '';

        for (const part of parts) {
          const trimmed = part.trim();
          if (!trimmed) continue;

          const parsed = parseSSEEvent(trimmed);
          if (!parsed) continue;

          switch (parsed.event) {
            case 'chunk': {
              try {
                const { text } = JSON.parse(parsed.data);
                setStreamingText((prev) => prev + text);
              } catch {
                // ignore malformed chunk
              }
              break;
            }
            case 'done': {
              try {
                const { result: translationResult } = JSON.parse(parsed.data);
                setResult(translationResult);
                setStreamingText('');
                setIsStreaming(false);
              } catch {
                // ignore malformed done event
              }
              break;
            }
            case 'error': {
              try {
                const { message } = JSON.parse(parsed.data);
                setError(message || '翻译过程中发生错误');
              } catch {
                setError('翻译过程中发生错误');
              }
              setIsStreaming(false);
              break;
            }
          }
        }
      }
    } catch {
      setError('网络连接失败，请检查网络后重试');
    } finally {
      setIsLoading(false);
      setIsStreaming(false);
    }
  }, []);

  return {
    isLoading,
    isStreaming,
    streamingText,
    result,
    error,
    translate,
    clearError,
    clearResult,
  };
}

'use client';

import { useState, useCallback, useEffect } from 'react';
import type { TranslationResult } from '@/types';

interface TranslationResultProps {
  result: TranslationResult | null;
  streamingText: string;
  isStreaming: boolean;
  onCopy: () => void;
  onRegenerate: () => void;
}

export default function TranslationResult({
  result,
  streamingText,
  isStreaming,
  onCopy,
  onRegenerate,
}: TranslationResultProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setCopied(false);
  }, [result]);

  const handleCopy = useCallback(() => {
    onCopy();
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [onCopy]);

  const hasContent = result || isStreaming || streamingText;

  return (
    <div className="flex flex-col gap-4">
      {/* ── Translation_Card ── */}
      <div className="glass-card glow-border glow shadow-soft rounded-2xl overflow-hidden transition-all duration-200">
        {/* Top bar */}
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 px-4 py-2.5">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {isStreaming ? '正在翻译...' : result ? '翻译结果' : '译文'}
          </span>
          {hasContent && (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleCopy}
                disabled={!result}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-slate-500 transition hover:bg-slate-100 disabled:opacity-30 dark:text-slate-400 dark:hover:bg-slate-800"
              >
                {copied ? (
                  <>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                    已复制
                  </>
                ) : (
                  <>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                    复制
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={onRegenerate}
                disabled={!result}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-slate-500 transition hover:bg-slate-100 disabled:opacity-30 dark:text-slate-400 dark:hover:bg-slate-800"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                重新生成
              </button>
            </div>
          )}
        </div>

        {/* Translation text content */}
        <div className="min-h-[120px]">
          {!hasContent ? (
            <div className="flex min-h-[200px] flex-col items-center justify-center gap-3 px-6 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-50 dark:bg-slate-800">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-slate-300 dark:text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129" />
                </svg>
              </div>
              <p className="text-sm text-slate-400 dark:text-slate-500">
                在上方输入文本，点击翻译
              </p>
            </div>
          ) : (
            <div className="p-4">
              {/* Streaming text */}
              {isStreaming && (
                <p className="whitespace-pre-wrap text-base leading-relaxed text-slate-800 dark:text-slate-200 animate-fade-in">
                  {streamingText}
                  <span className="ml-0.5 inline-block h-5 w-[2px] bg-blue-500 animate-blink" />
                </p>
              )}

              {/* Final translation text */}
              {result && !isStreaming && (
                <p className="whitespace-pre-wrap text-base leading-relaxed text-slate-900 dark:text-slate-100 animate-fade-in">
                  {result.translation}
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ── Explanation_Section ── */}
      {result && !isStreaming && (result.explanation || result.notes.length > 0) && (
        <div className="glass-card shadow-soft rounded-2xl overflow-hidden transition-all duration-200 animate-fade-in">
          <div className="p-4 space-y-4">
            {/* Explanation */}
            {result.explanation && (
              <div className="rounded-xl bg-slate-50 px-4 py-3 dark:bg-slate-800/60">
                <div className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  翻译说明
                </div>
                <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {result.explanation}
                </p>
              </div>
            )}

            {/* Notes / vocabulary */}
            {result.notes.length > 0 && (
              <div>
                <div className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  重点词汇
                </div>
                <div className="space-y-1.5">
                  {result.notes.map((note, i) => (
                    <div
                      key={i}
                      className="flex items-baseline gap-2 rounded-lg bg-slate-50 px-3 py-2 text-sm dark:bg-slate-800/60"
                    >
                      <span className="shrink-0 font-medium text-slate-700 dark:text-slate-300">
                        {note.term}
                      </span>
                      <span className="text-slate-300 dark:text-slate-600">→</span>
                      <span className="text-slate-500 dark:text-slate-400">
                        {note.explain}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

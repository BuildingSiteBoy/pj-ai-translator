'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import TranslatorForm from '@/components/TranslatorForm';
import TranslationResultView from '@/components/TranslationResult';
import HistoryDrawer from '@/components/HistoryPanel';
import ThemeToggle from '@/components/ThemeToggle';
import ErrorToast from '@/components/ErrorToast';
import { useTranslation } from '@/hooks/useTranslation';
import { useHistory } from '@/hooks/useHistory';
import { useTheme } from '@/hooks/useTheme';
import { models } from '@/config/models';
import type { TranslateRequest, HistoryEntry } from '@/types';

export default function Home() {
  const { theme, toggleTheme } = useTheme();
  const {
    isLoading,
    isStreaming,
    streamingText,
    result,
    error,
    translate,
    clearError,
  } = useTranslation();
  const { history, addEntry, clearHistory } = useHistory();

  const lastParamsRef = useRef<TranslateRequest | null>(null);
  const [formDefaults, setFormDefaults] = useState<Partial<TranslateRequest> | undefined>(undefined);
  const [historyOpen, setHistoryOpen] = useState(false);

  const prevResultRef = useRef(result);
  useEffect(() => {
    if (result && !prevResultRef.current && lastParamsRef.current) {
      addEntry({
        text: lastParamsRef.current.text,
        style: lastParamsRef.current.style,
        model: lastParamsRef.current.model,
        direction: lastParamsRef.current.direction,
        intensity: lastParamsRef.current.intensity,
        result,
      });
    }
    prevResultRef.current = result;
  }, [result, addEntry]);

  const handleTranslate = useCallback(
    (params: TranslateRequest) => {
      lastParamsRef.current = params;
      translate(params);
    },
    [translate]
  );

  const handleRegenerate = useCallback(() => {
    if (lastParamsRef.current) {
      translate(lastParamsRef.current);
    }
  }, [translate]);

  const handleCopy = useCallback(() => {
    if (result?.translation) {
      navigator.clipboard.writeText(result.translation);
    }
  }, [result]);

  const handleHistorySelect = useCallback((entry: HistoryEntry) => {
    setFormDefaults({
      text: entry.text,
      style: entry.style,
      model: entry.model,
      direction: entry.direction,
      intensity: entry.intensity,
    });
    setHistoryOpen(false);
  }, []);

  const noModels = models.length === 0;

  return (
    <div className="min-h-screen apple-gradient-page transition-colors">
      {/* Header */}
      <header className="sticky top-0 z-30 glass border-b border-slate-200/60 dark:border-slate-800/60">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 sm:px-6 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 text-white text-lg">
              译
            </div>
            <div>
              <h1 className="text-base font-semibold text-slate-900 dark:text-slate-100 leading-tight">
                AI 智能翻译
              </h1>
              <p className="text-xs text-slate-400 dark:text-slate-500">Powered by Gemini</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setHistoryOpen(true)}
              className="relative flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm text-slate-600 transition hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="hidden sm:inline">历史</span>
              {history.length > 0 && (
                <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-blue-500 px-1 text-[10px] font-medium text-white">
                  {history.length}
                </span>
              )}
            </button>
            <ThemeToggle theme={theme} onToggle={toggleTheme} />
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="mx-auto max-w-3xl px-4 sm:px-6 py-6 sm:py-8">
        {noModels ? (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-20 text-center dark:border-slate-800 dark:bg-slate-900/50">
            <div className="text-4xl mb-4">🤖</div>
            <p className="text-slate-500 dark:text-slate-400 font-medium">无可用模型</p>
            <p className="mt-2 text-sm text-slate-400 dark:text-slate-500">
              请在配置文件中添加至少一个模型
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            {/* Top: Input */}
            <div className="animate-slide-up">
              <TranslatorForm
                onSubmit={handleTranslate}
                isLoading={isLoading || isStreaming}
                defaults={formDefaults}
              />
            </div>

            {/* Bottom: Output */}
            <div className="animate-slide-up" style={{ animationDelay: '0.05s' }}>
              <TranslationResultView
                result={result}
                streamingText={streamingText}
                isStreaming={isStreaming}
                onCopy={handleCopy}
                onRegenerate={handleRegenerate}
              />
            </div>
          </div>
        )}
      </main>

      {/* History Drawer */}
      <HistoryDrawer
        history={history}
        onSelect={handleHistorySelect}
        onClear={clearHistory}
        open={historyOpen}
        onClose={() => setHistoryOpen(false)}
      />

      {/* Error toast */}
      <ErrorToast message={error} onDismiss={clearError} />
    </div>
  );
}

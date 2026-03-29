'use client';

import { useState, useMemo, useEffect } from 'react';
import { detectLanguage } from '@/lib/language-detector';
import { models } from '@/config/models';
import { TranslateRequest } from '@/types';

interface TranslatorFormProps {
  onSubmit: (params: TranslateRequest) => void;
  isLoading: boolean;
  defaults?: Partial<TranslateRequest>;
}

const MAX_CHARS = 5000;

export default function TranslatorForm({ onSubmit, isLoading, defaults }: TranslatorFormProps) {
  const [text, setText] = useState('');
  const [style, setStyle] = useState<'technical' | 'casual'>('technical');
  const [intensity, setIntensity] = useState<'mild' | 'spicy'>('mild');
  const [model, setModel] = useState(models[0]?.id ?? '');

  useEffect(() => {
    if (!defaults) return;
    if (defaults.text !== undefined) setText(defaults.text);
    if (defaults.style !== undefined) setStyle(defaults.style);
    if (defaults.intensity !== undefined) setIntensity(defaults.intensity);
    if (defaults.model !== undefined) setModel(defaults.model);
  }, [defaults]);

  const charCount = text.length;
  const isOverLimit = charCount > MAX_CHARS;

  const detection = useMemo(() => {
    if (text.trim().length === 0) return null;
    return detectLanguage(text);
  }, [text]);

  const directionLabel = detection
    ? detection.direction === 'zh2en'
      ? '中文 → English'
      : 'English → 中文'
    : null;

  const canSubmit = !isLoading && text.trim().length > 0 && !isOverLimit;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit || !detection) return;
    onSubmit({
      text,
      style,
      model,
      direction: detection.direction,
      ...(style === 'casual' ? { intensity } : {}),
    });
  }

  function handleClear() {
    setText('');
  }

  return (
    <form onSubmit={handleSubmit} className="flex h-full flex-col">
      <div className="glass-card shadow-soft rounded-2xl overflow-hidden flex flex-col h-full transition-all duration-200">
        {/* Top bar */}
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 px-4 py-2.5">
          <div className="flex items-center gap-2">
            {directionLabel ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
                </svg>
                {directionLabel}
              </span>
            ) : (
              <span className="text-xs text-slate-400 dark:text-slate-500">自动检测语言</span>
            )}
          </div>
          <select
            value={model}
            onChange={(e) => setModel(e.target.value)}
            className="rounded-lg border-0 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600 outline-none transition hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700 cursor-pointer"
          >
            {models.map((m) => (
              <option key={m.id} value={m.id}>{m.label}</option>
            ))}
          </select>
        </div>

        {/* Textarea */}
        <div className="relative flex-1 min-h-[200px]">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="输入或粘贴要翻译的文本..."
            className="h-full w-full resize-none border-0 bg-transparent px-4 py-3 text-base leading-relaxed text-slate-900 placeholder-slate-300 outline-none dark:text-slate-100 dark:placeholder-slate-600 min-h-[200px]"
          />
          {text.length > 0 && (
            <button
              type="button"
              onClick={handleClear}
              className="absolute right-3 top-3 rounded-full p-1 text-slate-300 transition hover:bg-slate-100 hover:text-slate-500 dark:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-400"
              aria-label="清空文本"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>

        {/* Bottom bar */}
        <div className="border-t border-slate-100 dark:border-slate-800 px-4 py-3">
          {/* Style & Intensity */}
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <div className="flex rounded-lg bg-slate-100 p-0.5 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => setStyle('technical')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-all ${
                  style === 'technical'
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-slate-100'
                    : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-300'
                }`}
              >
                📐 专业技术
              </button>
              <button
                type="button"
                onClick={() => setStyle('casual')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-all ${
                  style === 'casual'
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-slate-100'
                    : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-300'
                }`}
              >
                😎 美式口语
              </button>
            </div>

            {style === 'casual' && (
              <div className="flex rounded-lg bg-slate-100 p-0.5 dark:bg-slate-800 animate-fade-in">
                <button
                  type="button"
                  onClick={() => setIntensity('mild')}
                  className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-all ${
                    intensity === 'mild'
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-slate-100'
                      : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-300'
                  }`}
                >
                  🌿 温和
                </button>
                <button
                  type="button"
                  onClick={() => setIntensity('spicy')}
                  className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-all ${
                    intensity === 'spicy'
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-slate-100'
                      : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-300'
                  }`}
                >
                  🌶️ 辣味
                </button>
              </div>
            )}
          </div>

          {/* Submit row */}
          <div className="flex items-center justify-between">
            <span className={`text-xs tabular-nums ${isOverLimit ? 'text-red-500 font-medium' : 'text-slate-400 dark:text-slate-500'}`}>
              {charCount.toLocaleString()} / {MAX_CHARS.toLocaleString()}
            </span>
            <button
              type="submit"
              disabled={!canSubmit}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 to-violet-600 px-5 py-2 text-sm font-medium text-white shadow-md shadow-blue-500/20 transition-all hover:shadow-lg hover:shadow-blue-500/30 hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none active:scale-[0.98]"
            >
              {isLoading ? (
                <>
                  <svg className="h-4 w-4 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  翻译中...
                </>
              ) : (
                <>
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129" />
                  </svg>
                  翻译
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}

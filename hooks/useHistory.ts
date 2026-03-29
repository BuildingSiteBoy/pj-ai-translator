'use client';

import { useState, useEffect, useCallback } from 'react';
import type { HistoryEntry } from '@/types';

const STORAGE_KEY = 'ai-translator-history';
const MAX_ENTRIES = 50;

export function useHistory(): {
  history: HistoryEntry[];
  addEntry: (entry: Omit<HistoryEntry, 'id' | 'timestamp'>) => void;
  clearHistory: () => void;
} {
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed: HistoryEntry[] = JSON.parse(stored);
        setHistory(parsed.sort((a, b) => b.timestamp - a.timestamp));
      }
    } catch {
      // ignore corrupted localStorage data
    }
  }, []);

  const addEntry = useCallback(
    (entry: Omit<HistoryEntry, 'id' | 'timestamp'>) => {
      const newEntry: HistoryEntry = {
        ...entry,
        id: crypto.randomUUID(),
        timestamp: Date.now(),
      };

      setHistory((prev) => {
        const updated = [newEntry, ...prev]
          .sort((a, b) => b.timestamp - a.timestamp)
          .slice(0, MAX_ENTRIES);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        return updated;
      });
    },
    []
  );

  const clearHistory = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setHistory([]);
  }, []);

  return { history, addEntry, clearHistory };
}

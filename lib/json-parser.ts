import type { TranslationResult } from '@/types';

/**
 * Parse a raw string from Gemini API into a structured TranslationResult.
 *
 * 1. Try direct JSON.parse
 * 2. Try extracting JSON from ```json ... ``` code blocks
 * 3. Validate the parsed object structure
 * 4. Fall back to { translation: raw, explanation: '', notes: [] }
 */
export function parseTranslationResult(raw: string): TranslationResult {
  const fallback: TranslationResult = {
    translation: raw,
    explanation: '',
    notes: [],
  };

  let parsed: unknown;

  // Step 1: Try direct JSON parse
  try {
    parsed = JSON.parse(raw);
  } catch {
    // Step 2: Try extracting from ```json ... ``` code block
    const match = raw.match(/```json\s*([\s\S]*?)```/);
    if (match) {
      try {
        parsed = JSON.parse(match[1].trim());
      } catch {
        return fallback;
      }
    } else {
      return fallback;
    }
  }

  // Step 3: Validate structure
  if (!isValidTranslationResult(parsed)) {
    return fallback;
  }

  return parsed;
}

function isValidTranslationResult(obj: unknown): obj is TranslationResult {
  if (typeof obj !== 'object' || obj === null) return false;

  const record = obj as Record<string, unknown>;

  // translation must be a non-empty string
  if (typeof record.translation !== 'string' || record.translation.length === 0) return false;

  // explanation must be a string
  if (typeof record.explanation !== 'string') return false;

  // notes must be an array where each item has term (string) and explain (string)
  if (!Array.isArray(record.notes)) return false;

  for (const note of record.notes) {
    if (typeof note !== 'object' || note === null) return false;
    if (typeof note.term !== 'string' || typeof note.explain !== 'string') return false;
  }

  return true;
}

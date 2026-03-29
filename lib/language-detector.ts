import { DetectionResult } from '@/types';

/**
 * Detects the primary language of the input text based on CJK character ratio.
 *
 * Uses the CJK Unified Ideographs Unicode range (U+4E00-U+9FFF) to calculate
 * the proportion of Chinese characters. If the ratio exceeds 30%, the translation
 * direction is zh2en; otherwise en2zh.
 */
export function detectLanguage(text: string): DetectionResult {
  if (text.length === 0) {
    return { direction: 'en2zh', confidence: 0 };
  }

  let cjkCount = 0;
  for (const char of text) {
    const code = char.codePointAt(0)!;
    if (code >= 0x4e00 && code <= 0x9fff) {
      cjkCount++;
    }
  }

  const confidence = cjkCount / text.length;
  const direction = confidence > 0.3 ? 'zh2en' : 'en2zh';

  return { direction, confidence };
}

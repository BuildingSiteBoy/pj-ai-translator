import { describe, it, expect } from 'vitest';
import { detectLanguage } from '@/lib/language-detector';

describe('detectLanguage', () => {
  it('returns en2zh with confidence 0 for empty string', () => {
    const result = detectLanguage('');
    expect(result.direction).toBe('en2zh');
    expect(result.confidence).toBe(0);
  });

  it('returns zh2en for pure Chinese text', () => {
    const result = detectLanguage('你好世界');
    expect(result.direction).toBe('zh2en');
    expect(result.confidence).toBe(1);
  });

  it('returns en2zh for pure English text', () => {
    const result = detectLanguage('hello world');
    expect(result.direction).toBe('en2zh');
    expect(result.confidence).toBe(0);
  });

  it('returns zh2en when CJK ratio exceeds 30%', () => {
    // 4 CJK chars + 8 ASCII chars = 12 total, ratio = 4/12 ≈ 0.333 > 0.3
    const result = detectLanguage('你好世界abcdefgh');
    expect(result.direction).toBe('zh2en');
    expect(result.confidence).toBeCloseTo(4 / 12);
  });

  it('returns en2zh when CJK ratio is exactly 30%', () => {
    // 3 CJK chars + 7 ASCII chars = 10 total, ratio = 3/10 = 0.3 (not > 0.3)
    const result = detectLanguage('你好世abcdefg');
    expect(result.direction).toBe('en2zh');
    expect(result.confidence).toBeCloseTo(0.3);
  });

  it('returns en2zh when CJK ratio is below 30%', () => {
    // 1 CJK char + 9 ASCII chars = 10 total, ratio = 0.1
    const result = detectLanguage('你abcdefghi');
    expect(result.direction).toBe('en2zh');
    expect(result.confidence).toBeCloseTo(0.1);
  });

  it('confidence equals the actual CJK character ratio', () => {
    const text = '你好hello';
    // 2 CJK + 5 ASCII = 7 total
    const result = detectLanguage(text);
    expect(result.confidence).toBeCloseTo(2 / 7);
  });

  it('handles mixed text with punctuation and spaces', () => {
    const text = '这是一个测试 test string!';
    // CJK chars: 这是一个测试 = 6, total length = 19
    const result = detectLanguage(text);
    expect(result.confidence).toBeCloseTo(6 / text.length);
    expect(result.direction).toBe('zh2en'); // 6/19 ≈ 0.316 > 0.3
  });
});

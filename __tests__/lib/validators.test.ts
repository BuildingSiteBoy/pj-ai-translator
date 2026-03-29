import { describe, it, expect } from 'vitest';
import { validateTranslateRequest } from '@/lib/validators';

const validRequest = {
  text: 'Hello world',
  style: 'technical' as const,
  model: 'gemini-2.5-flash',
  direction: 'zh2en' as const,
};

describe('validateTranslateRequest', () => {
  it('accepts a valid technical request', () => {
    const result = validateTranslateRequest(validRequest);
    expect(result).toEqual({ success: true, data: validRequest });
  });

  it('accepts a valid casual request with intensity', () => {
    const req = { ...validRequest, style: 'casual', intensity: 'spicy' };
    const result = validateTranslateRequest(req);
    expect(result).toEqual({ success: true, data: req });
  });

  it('accepts casual request without intensity', () => {
    const req = { ...validRequest, style: 'casual' };
    const result = validateTranslateRequest(req);
    expect(result).toEqual({ success: true, data: req });
  });

  // body validation
  it('rejects null body', () => {
    const result = validateTranslateRequest(null);
    expect(result.success).toBe(false);
  });

  it('rejects non-object body', () => {
    const result = validateTranslateRequest('string');
    expect(result.success).toBe(false);
  });

  // text validation
  it('rejects empty text', () => {
    const result = validateTranslateRequest({ ...validRequest, text: '' });
    expect(result.success).toBe(false);
  });

  it('rejects text longer than 5000 characters', () => {
    const result = validateTranslateRequest({ ...validRequest, text: 'a'.repeat(5001) });
    expect(result.success).toBe(false);
  });

  it('accepts text with exactly 5000 characters', () => {
    const result = validateTranslateRequest({ ...validRequest, text: 'a'.repeat(5000) });
    expect(result.success).toBe(true);
  });

  it('rejects missing text', () => {
    const { text, ...rest } = validRequest;
    const result = validateTranslateRequest(rest);
    expect(result.success).toBe(false);
  });

  // style validation
  it('rejects invalid style', () => {
    const result = validateTranslateRequest({ ...validRequest, style: 'formal' });
    expect(result.success).toBe(false);
  });

  // model validation
  it('rejects invalid model', () => {
    const result = validateTranslateRequest({ ...validRequest, model: 'gpt-4' });
    expect(result.success).toBe(false);
  });

  // direction validation
  it('rejects invalid direction', () => {
    const result = validateTranslateRequest({ ...validRequest, direction: 'fr2en' });
    expect(result.success).toBe(false);
  });

  it('accepts en2zh direction', () => {
    const req = { ...validRequest, direction: 'en2zh' };
    const result = validateTranslateRequest(req);
    expect(result.success).toBe(true);
  });

  // intensity validation
  it('rejects invalid intensity for casual style', () => {
    const result = validateTranslateRequest({
      ...validRequest,
      style: 'casual',
      intensity: 'extreme',
    });
    expect(result.success).toBe(false);
  });

  it('ignores intensity for technical style', () => {
    const result = validateTranslateRequest({
      ...validRequest,
      style: 'technical',
      intensity: 'anything',
    });
    // intensity is ignored for technical style, so it should pass
    expect(result.success).toBe(true);
  });
});

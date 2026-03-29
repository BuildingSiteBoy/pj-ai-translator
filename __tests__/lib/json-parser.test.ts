import { describe, it, expect } from 'vitest';
import { parseTranslationResult } from '@/lib/json-parser';

describe('parseTranslationResult', () => {
  const validResult = {
    translation: 'Hello world',
    explanation: 'Direct translation',
    notes: [{ term: 'world', explain: '世界' }],
  };

  // Valid JSON input
  it('parses valid JSON string directly', () => {
    const raw = JSON.stringify(validResult);
    expect(parseTranslationResult(raw)).toEqual(validResult);
  });

  it('parses valid JSON with empty notes array', () => {
    const result = { translation: 'Hi', explanation: '', notes: [] };
    expect(parseTranslationResult(JSON.stringify(result))).toEqual(result);
  });

  it('parses valid JSON with multiple notes', () => {
    const result = {
      translation: 'Test',
      explanation: 'Some explanation',
      notes: [
        { term: 'a', explain: 'b' },
        { term: 'c', explain: 'd' },
      ],
    };
    expect(parseTranslationResult(JSON.stringify(result))).toEqual(result);
  });

  // JSON wrapped in code blocks
  it('extracts JSON from ```json code block', () => {
    const raw = '```json\n' + JSON.stringify(validResult) + '\n```';
    expect(parseTranslationResult(raw)).toEqual(validResult);
  });

  it('extracts JSON from code block with extra whitespace', () => {
    const raw = '```json\n  ' + JSON.stringify(validResult) + '  \n```';
    expect(parseTranslationResult(raw)).toEqual(validResult);
  });

  it('extracts JSON from code block with surrounding text', () => {
    const raw = 'Here is the result:\n```json\n' + JSON.stringify(validResult) + '\n```\nDone.';
    expect(parseTranslationResult(raw)).toEqual(validResult);
  });

  // Invalid JSON (fallback)
  it('returns fallback for plain text', () => {
    const raw = 'This is not JSON at all';
    const result = parseTranslationResult(raw);
    expect(result).toEqual({
      translation: raw,
      explanation: '',
      notes: [],
    });
  });

  it('returns fallback for malformed JSON', () => {
    const raw = '{ translation: broken }';
    const result = parseTranslationResult(raw);
    expect(result).toEqual({
      translation: raw,
      explanation: '',
      notes: [],
    });
  });

  it('returns fallback for invalid JSON inside code block', () => {
    const raw = '```json\n{ broken }\n```';
    const result = parseTranslationResult(raw);
    expect(result).toEqual({
      translation: raw,
      explanation: '',
      notes: [],
    });
  });

  // Valid JSON but missing required fields (fallback)
  it('returns fallback when translation is missing', () => {
    const raw = JSON.stringify({ explanation: 'test', notes: [] });
    const result = parseTranslationResult(raw);
    expect(result).toEqual({
      translation: raw,
      explanation: '',
      notes: [],
    });
  });

  it('returns fallback when translation is empty string', () => {
    const raw = JSON.stringify({ translation: '', explanation: 'test', notes: [] });
    const result = parseTranslationResult(raw);
    expect(result).toEqual({
      translation: raw,
      explanation: '',
      notes: [],
    });
  });

  it('returns fallback when explanation is missing', () => {
    const raw = JSON.stringify({ translation: 'Hi', notes: [] });
    const result = parseTranslationResult(raw);
    expect(result).toEqual({
      translation: raw,
      explanation: '',
      notes: [],
    });
  });

  it('returns fallback when notes is not an array', () => {
    const raw = JSON.stringify({ translation: 'Hi', explanation: '', notes: 'not array' });
    const result = parseTranslationResult(raw);
    expect(result).toEqual({
      translation: raw,
      explanation: '',
      notes: [],
    });
  });

  it('returns fallback when a note item is missing term', () => {
    const raw = JSON.stringify({
      translation: 'Hi',
      explanation: '',
      notes: [{ explain: 'missing term' }],
    });
    const result = parseTranslationResult(raw);
    expect(result).toEqual({
      translation: raw,
      explanation: '',
      notes: [],
    });
  });

  it('returns fallback when a note item is missing explain', () => {
    const raw = JSON.stringify({
      translation: 'Hi',
      explanation: '',
      notes: [{ term: 'missing explain' }],
    });
    const result = parseTranslationResult(raw);
    expect(result).toEqual({
      translation: raw,
      explanation: '',
      notes: [],
    });
  });

  // Empty string input
  it('returns fallback for empty string', () => {
    const result = parseTranslationResult('');
    expect(result).toEqual({
      translation: '',
      explanation: '',
      notes: [],
    });
  });
});

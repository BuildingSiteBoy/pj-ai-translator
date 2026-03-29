import { describe, it, expect } from 'vitest';
import { models, getModelIds, isValidModel } from '../../config/models';

describe('config/models', () => {
  it('should export default models with correct structure', () => {
    expect(models).toHaveLength(2);
    expect(models[0]).toEqual({ id: 'gemini-2.5-flash', label: 'Gemini 2.5 Flash' });
    expect(models[1]).toEqual({ id: 'gemini-2.5-pro', label: 'Gemini 2.5 Pro' });
  });

  it('getModelIds should return array of model IDs', () => {
    const ids = getModelIds();
    expect(ids).toEqual(['gemini-2.5-flash', 'gemini-2.5-pro']);
  });

  it('isValidModel should return true for valid model IDs', () => {
    expect(isValidModel('gemini-2.5-flash')).toBe(true);
    expect(isValidModel('gemini-2.5-pro')).toBe(true);
  });

  it('isValidModel should return false for invalid model IDs', () => {
    expect(isValidModel('gpt-4')).toBe(false);
    expect(isValidModel('')).toBe(false);
    expect(isValidModel('gemini-2.5-FLASH')).toBe(false);
  });
});

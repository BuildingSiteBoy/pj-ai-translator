import { describe, it, expect } from 'vitest';
import { buildPrompt } from '@/lib/prompt-engine';

describe('buildPrompt', () => {
  describe('technical style', () => {
    it('mentions IT, frontend, backend, database, API, cloud computing terminology', () => {
      const prompt = buildPrompt({
        text: '你好世界',
        style: 'technical',
        direction: 'zh2en',
      });
      expect(prompt).toContain('IT');
      expect(prompt).toContain('前端');
      expect(prompt).toContain('后端');
      expect(prompt).toContain('数据库');
      expect(prompt).toContain('API');
      expect(prompt).toContain('云计算');
    });

    it('includes zh2en direction instruction', () => {
      const prompt = buildPrompt({
        text: '你好世界',
        style: 'technical',
        direction: 'zh2en',
      });
      expect(prompt).toContain('中文→英文');
    });

    it('includes en2zh direction instruction', () => {
      const prompt = buildPrompt({
        text: 'Hello world',
        style: 'technical',
        direction: 'en2zh',
      });
      expect(prompt).toContain('英文→中文');
    });

    it('includes JSON output format requirement', () => {
      const prompt = buildPrompt({
        text: 'test',
        style: 'technical',
        direction: 'zh2en',
      });
      expect(prompt).toContain('"translation"');
      expect(prompt).toContain('"explanation"');
      expect(prompt).toContain('"notes"');
      expect(prompt).toContain('"term"');
      expect(prompt).toContain('"explain"');
    });

    it('includes the input text', () => {
      const prompt = buildPrompt({
        text: '这是一段测试文本',
        style: 'technical',
        direction: 'zh2en',
      });
      expect(prompt).toContain('这是一段测试文本');
    });

    it('includes auto-rewrite instruction', () => {
      const prompt = buildPrompt({
        text: 'test',
        style: 'technical',
        direction: 'zh2en',
      });
      expect(prompt).toContain('不自然的翻译请自动重写');
    });

    it('includes Chinese writing instruction for explanation and notes', () => {
      const prompt = buildPrompt({
        text: 'test',
        style: 'technical',
        direction: 'zh2en',
      });
      expect(prompt).toContain('用中文写 explanation 和 notes.explain');
    });
  });

  describe('casual style', () => {
    it('mentions LA young person chat style', () => {
      const prompt = buildPrompt({
        text: 'Hello',
        style: 'casual',
        direction: 'en2zh',
      });
      expect(prompt).toContain('洛杉矶年轻人聊天风格');
    });

    it('includes JSON output format requirement', () => {
      const prompt = buildPrompt({
        text: 'test',
        style: 'casual',
        direction: 'en2zh',
      });
      expect(prompt).toContain('"translation"');
      expect(prompt).toContain('"explanation"');
      expect(prompt).toContain('"notes"');
    });

    it('includes direction instruction for zh2en', () => {
      const prompt = buildPrompt({
        text: '你好',
        style: 'casual',
        direction: 'zh2en',
      });
      expect(prompt).toContain('中文→英文');
    });

    it('includes auto-rewrite instruction', () => {
      const prompt = buildPrompt({
        text: 'test',
        style: 'casual',
        direction: 'en2zh',
      });
      expect(prompt).toContain('不自然的翻译请自动重写');
    });

    it('includes Chinese writing instruction for explanation and notes', () => {
      const prompt = buildPrompt({
        text: 'test',
        style: 'casual',
        direction: 'en2zh',
      });
      expect(prompt).toContain('用中文写 explanation 和 notes.explain');
    });
  });

  describe('intensity control for casual style', () => {
    it('mild: limits informal language and avoids dirty words', () => {
      const prompt = buildPrompt({
        text: 'Hello',
        style: 'casual',
        direction: 'en2zh',
        intensity: 'mild',
      });
      expect(prompt).toContain('保持温和');
      expect(prompt).toContain('避免 dirty words');
    });

    it('spicy: allows moderate dirty words and strong colloquial expressions', () => {
      const prompt = buildPrompt({
        text: 'Hello',
        style: 'casual',
        direction: 'en2zh',
        intensity: 'spicy',
      });
      expect(prompt).toContain('dirty words');
      expect(prompt).toContain('强烈口语表达');
    });

    it('mild and spicy produce different prompts', () => {
      const base = { text: 'Hello', style: 'casual' as const, direction: 'en2zh' as const };
      const mild = buildPrompt({ ...base, intensity: 'mild' });
      const spicy = buildPrompt({ ...base, intensity: 'spicy' });
      expect(mild).not.toEqual(spicy);
    });

    it('defaults to mild behavior when intensity is undefined', () => {
      const withoutIntensity = buildPrompt({
        text: 'Hello',
        style: 'casual',
        direction: 'en2zh',
      });
      const withMild = buildPrompt({
        text: 'Hello',
        style: 'casual',
        direction: 'en2zh',
        intensity: 'mild',
      });
      expect(withoutIntensity).toEqual(withMild);
    });
  });
});

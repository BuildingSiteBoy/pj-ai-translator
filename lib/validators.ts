import { TranslateRequest } from '@/types';
import { isValidModel } from '@/config/models';

type ValidationResult =
  | { success: true; data: TranslateRequest }
  | { success: false; error: string };

export function validateTranslateRequest(body: unknown): ValidationResult {
  if (typeof body !== 'object' || body === null) {
    return { success: false, error: '请求体必须是一个对象' };
  }

  const obj = body as Record<string, unknown>;

  // Validate text
  if (typeof obj.text !== 'string' || obj.text.length === 0) {
    return { success: false, error: '文本不能为空' };
  }
  if (obj.text.length > 5000) {
    return { success: false, error: '文本长度不能超过 5000 个字符' };
  }

  // Validate style
  if (obj.style !== 'technical' && obj.style !== 'casual') {
    return { success: false, error: 'style 必须为 "technical" 或 "casual"' };
  }

  // Validate model
  if (typeof obj.model !== 'string' || !isValidModel(obj.model)) {
    return { success: false, error: 'model 不在允许的模型列表中' };
  }

  // Validate direction
  if (obj.direction !== 'zh2en' && obj.direction !== 'en2zh') {
    return { success: false, error: 'direction 必须为 "zh2en" 或 "en2zh"' };
  }

  // Validate intensity (optional, only for casual style)
  if (obj.style === 'casual' && obj.intensity !== undefined) {
    if (obj.intensity !== 'mild' && obj.intensity !== 'spicy') {
      return { success: false, error: 'intensity 必须为 "mild" 或 "spicy"' };
    }
  }

  const data: TranslateRequest = {
    text: obj.text,
    style: obj.style,
    model: obj.model,
    direction: obj.direction,
  };

  if (obj.style === 'casual' && obj.intensity !== undefined) {
    data.intensity = obj.intensity as 'mild' | 'spicy';
  }

  return { success: true, data };
}

export interface TranslateRequest {
  text: string;
  style: 'technical' | 'casual';
  model: string;
  direction: 'zh2en' | 'en2zh';
  intensity?: 'mild' | 'spicy';
}

export interface TranslationResult {
  translation: string;
  explanation: string;
  notes: VocabularyNote[];
}

export interface VocabularyNote {
  term: string;
  explain: string;
}

export interface HistoryEntry {
  id: string;
  text: string;
  style: 'technical' | 'casual';
  model: string;
  direction: 'zh2en' | 'en2zh';
  intensity?: 'mild' | 'spicy';
  result: TranslationResult;
  timestamp: number;
}

export interface ModelConfig {
  id: string;
  label: string;
}

export interface DetectionResult {
  direction: 'zh2en' | 'en2zh';
  confidence: number;
}

export interface ErrorResponse {
  error: string;
  code: number;
}

export interface RateLimitEntry {
  count: number;
  resetTime: number;
}

import { ModelConfig } from '../types';

export const models: ModelConfig[] = [
  { id: 'gemini-2.5-flash', label: 'Gemini 2.5 Flash' },
  { id: 'gemini-2.5-pro', label: 'Gemini 2.5 Pro' },
];

export function getModelIds(): string[] {
  return models.map((m) => m.id);
}

export function isValidModel(id: string): boolean {
  return models.some((m) => m.id === id);
}

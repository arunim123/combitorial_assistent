export type Mode = 'single' | 'pairs' | 'triples';
export type Style = 'hardware' | 'software' | 'social' | 'hybrid';

export interface Invention {
  prompt: string;
  text: string;
  fallback: boolean;
  combination?: string[];
}

export type GenerationResult = Invention | Invention[];

export interface Lists {
  [key: string]: string[];
}

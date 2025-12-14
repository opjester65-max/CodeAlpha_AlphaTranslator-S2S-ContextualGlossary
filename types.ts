export interface GlossaryEntry {
  term: string;
  translation: string;
}

export enum AppMode {
  TEXT = 'TEXT',
  CONVERSATION = 'CONVERSATION',
}

export enum Speaker {
  A = 'A', // Usually the local user / Language 1
  B = 'B', // The partner / Language 2
}

export interface ChatMessage {
  id: string;
  speaker: Speaker;
  text: string;
  translation: string;
  originalLang: string;
  targetLang: string;
  timestamp: number;
  audioUrl?: string; // URL for the synthesized speech blob
}

export interface LanguageOption {
  code: string;
  name: string;
  voiceName: string; // Mapping to Gemini TTS voices (Puck, Kore, etc.)
}

export interface TranslationResult {
  translatedText: string;
  audioBase64?: string;
  detectedLanguage?: string;
}

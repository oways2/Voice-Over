export type VoiceDialect = 'Sudanese' | 'Global';

export interface VoiceOption {
  id: string;
  baseVoice: string;
  name: string;
  nameEn?: string;
  timbre: string;
  gender: 'Masculine' | 'Feminine';
  dialect: VoiceDialect;
  region?: string;
  dialectDirective?: string;
  recommendedFor: string;
  isDefault?: boolean;
}

export interface AudioTake {
  id: string;
  takeNumber: number;
  text: string;
  promptStyle: string;
  voiceId: string;
  voiceName: string;
  model: string;
  audioBase64: string;
  mimeType: string;
  audioUrl: string;
  duration: number;
  createdAt: string;
}

export interface ScriptPreset {
  id: string;
  title: string;
  titleAr?: string;
  category: 'Official' | 'Sudanese' | 'Supply Chain' | 'Bilingual' | 'Executive' | 'Commercial';
  text: string;
  stylePrompt: string;
  voiceId: string;
  badge: string;
}

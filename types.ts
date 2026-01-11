export interface VoiceOption {
  name: string;
  description: string;
  gender: 'Male' | 'Female';
}

export interface GenerationConfig {
  text: string;
  voiceName: string;
  language: string;
  style: string;
  speed: string;
  mode: 'single' | 'multi';
  secondVoiceName?: string;
}

export type Gender = 'Female' | 'Male';

export type AudioEffectType = 'none' | 'reverb' | 'echo' | 'chorus';

export interface EffectConfig {
  mix: number;      // 0 to 1
  decay?: number;   // Reverb: 0.1 to 10.0 (seconds)
  delay?: number;   // Echo: 0.0 to 1.0 (seconds)
  feedback?: number;// Echo: 0.0 to 0.95
  speed?: number;   // Chorus: 0.1 to 10.0 (Hz)
  depth?: number;   // Chorus: 0.0 to 0.01 (seconds)
}

export interface AudioState {
  blob: Blob | null;
  url: string | null;
  isPlaying: boolean;
}
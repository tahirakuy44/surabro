import { VoiceOption, EffectConfig, AudioEffectType } from './types';

export const FEMALE_VOICES: VoiceOption[] = [
    { name: 'Zephyr', description: 'Bright, energetic, light', gender: 'Female' },
    { name: 'Kore', description: 'Firm, professional, confident', gender: 'Female' },
    { name: 'Leda', description: 'Young, fresh, lively', gender: 'Female' },
    { name: 'Aoede', description: 'Light, relaxed, naturally flowing', gender: 'Female' },
    { name: 'Callirrhoe', description: 'Calm, relaxed, friendly', gender: 'Female' },
    { name: 'Autonoe', description: 'Bright, warm, optimistic', gender: 'Female' },
    { name: 'Despina', description: 'Smooth, elegant, professional', gender: 'Female' },
    { name: 'Erinome', description: 'Clear, light, easy to understand', gender: 'Female' },
    { name: 'Laomedeia', description: 'Cheerful, optimistic, positive', gender: 'Female' },
    { name: 'Achernar', description: 'Gentle, polite, friendly', gender: 'Female' },
    { name: 'Gacrux', description: 'Mature, calm, authoritative', gender: 'Female' },
    { name: 'Sulafat', description: 'Warm, friendly, empathetic', gender: 'Female' }
];

export const MALE_VOICES: VoiceOption[] = [
    { name: 'Puck', description: 'Cheerful, energetic, positive', gender: 'Male' },
    { name: 'Charon', description: 'Informative, clear, professional', gender: 'Male' },
    { name: 'Fenrir', description: 'Enthusiastic, expressive, high energy', gender: 'Male' },
    { name: 'Orus', description: 'Firm, steady, authoritative', gender: 'Male' },
    { name: 'Enceladus', description: 'Soft, natural, breathing', gender: 'Male' },
    { name: 'Iapetus', description: 'Clear, firm, focused', gender: 'Male' },
    { name: 'Umbriel', description: 'Relaxed, friendly, flexible', gender: 'Male' },
    { name: 'Algieba', description: 'Smooth, elegant, classy', gender: 'Male' },
    { name: 'Algenib', description: 'Heavy, characterful, unique', gender: 'Male' },
    { name: 'Rasalgethi', description: 'Informative, neutral, structured', gender: 'Male' },
    { name: 'Alnilam', description: 'Firm, professional, strong', gender: 'Male' },
    { name: 'Schedar', description: 'Balanced, natural, stable', gender: 'Male' },
    { name: 'Pulcherrima', description: 'Firm, focused, dominant', gender: 'Male' },
    { name: 'Achird', description: 'Friendly, approachable, light', gender: 'Male' },
    { name: 'Zubenelgenubi', description: 'Relaxed, informal, natural', gender: 'Male' },
    { name: 'Vindemiatrix', description: 'Gentle, calm, empathetic', gender: 'Male' },
    { name: 'Sadachbia', description: 'Cheerful, lively, energetic', gender: 'Male' },
    { name: 'Sadaltager', description: 'Smart, calm, mentor-like', gender: 'Male' }
];

export const ALL_VOICES = [...FEMALE_VOICES, ...MALE_VOICES];

export const SAMPLE_RATE = 24000;
export const NUM_CHANNELS = 1;

export const LANGUAGES = [
    { value: 'Bahasa Indonesia', label: 'Bahasa Indonesia' },
    { value: 'Javanese', label: 'Javanese' },
    { value: 'English', label: 'English' },
    { value: 'custom', label: 'Custom...' }
];

export const STYLES = [
    { value: '', label: '-- Natural (No Style) --' },
    { value: 'cheerful', label: 'Cheerful & Energetic' },
    { value: 'professional', label: 'Professional & Informative' },
    { value: 'calm', label: 'Calm & Reassuring' },
    { value: 'energetic', label: 'Energetic & Enthusiastic' },
    { value: 'sad', label: 'Sad & Empathetic' },
    { value: 'poetic', label: 'Poetic & Dramatic (Puisi)' },
    { value: 'motivational', label: 'Motivational & Inspiring (Motivasi)' },
    { value: 'whispering', label: 'Whispering & Intimate' },
    { value: 'custom', label: 'Custom...' }
];

export const SPEEDS = [
    { value: 'speaking very slowly', label: 'Very Slow' },
    { value: 'speaking slowly', label: 'Slow' },
    { value: 'speaking at a medium pace', label: 'Medium (Default)' },
    { value: 'speaking quickly', label: 'Fast' },
    { value: 'speaking very quickly', label: 'Very Fast' }
];

export const AUDIO_EFFECTS = [
    { value: 'none', label: 'None' },
    { value: 'reverb', label: 'Reverb (Space)' },
    { value: 'echo', label: 'Echo (Delay)' },
    { value: 'chorus', label: 'Chorus (Ensemble)' }
];

export const DEFAULT_EFFECT_CONFIGS: Record<AudioEffectType, EffectConfig> = {
    none: { mix: 0 },
    reverb: { mix: 0.5, decay: 2.0 },
    echo: { mix: 0.4, delay: 0.3, feedback: 0.4 },
    chorus: { mix: 0.5, speed: 1.5, depth: 0.002 }
};
import { GoogleGenAI, Modality } from "@google/genai";
import { GenerationConfig } from "../types";

const createPrompt = (config: GenerationConfig): string => {
  const parts: string[] = [];
  
  // Note: For multi-speaker, the prompt often needs to handle the turn-taking structure itself,
  // but we still want to inject style/language instructions at the very beginning.

  if (config.language && config.language !== 'Bahasa Indonesia' && config.language !== 'English') {
    parts.push(`in ${config.language}`);
  } else if (config.language === 'English') {
    parts.push(`in English`);
  }

  if (config.style) {
    parts.push(`with a ${config.style} tone`);
  }
  
  if (config.speed) {
    parts.push(config.speed);
  }

  const prefix = parts.length > 0 ? `Speak ${parts.join(' ')}: ` : '';
  
  // For multi-speaker, strictly prepending instructions might sometimes confuse the turn mapping 
  // if not separated clearly, but usually works fine.
  // We return the combined string.
  return `${prefix}\n${config.text}`;
};

export const generateSpeech = async (config: GenerationConfig): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = createPrompt(config);
  
  let speechConfig: any = {};

  if (config.mode === 'multi' && config.secondVoiceName) {
    // Multi-speaker configuration
    speechConfig = {
      multiSpeakerVoiceConfig: {
        speakerVoiceConfigs: [
          {
            speaker: 'Speaker 1', // This key must match the text prompt labels
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: config.voiceName }
            }
          },
          {
            speaker: 'Speaker 2', // This key must match the text prompt labels
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: config.secondVoiceName }
            }
          }
        ]
      }
    };
  } else {
    // Single speaker configuration
    speechConfig = {
      voiceConfig: {
        prebuiltVoiceConfig: { voiceName: config.voiceName },
      },
    };
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: prompt }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: speechConfig,
      },
    });

    const audioData = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

    if (!audioData) {
        throw new Error("No audio data returned from the API.");
    }

    return audioData;
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    throw new Error(error.message || "Failed to generate speech");
  }
};
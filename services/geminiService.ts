import { GoogleGenAI, Modality, Type } from "@google/genai";
import { GlossaryEntry } from "../types";

// NOTE: In a real production app, you might proxy this through a backend.
// For this demo, we use the env variable directly as instructed.
const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

/**
 * Perform a context-aware translation using Gemini.
 * It injects the glossary terms into the system prompt to ensure specific terminology is used.
 */
export const translateWithGlossary = async (
  text: string,
  sourceLang: string,
  targetLang: string,
  glossary: GlossaryEntry[]
): Promise<string> => {
  if (!text.trim()) return "";

  // Filter glossary for efficiency - only include terms present in the text (case-insensitive)
  const relevantGlossary = glossary.filter(entry => 
    text.toLowerCase().includes(entry.term.toLowerCase())
  );

  const glossaryInstruction = relevantGlossary.length > 0 
    ? `
    CRITICAL INSTRUCTION: You MUST use the following specific terminology translations. Do not deviate from these matches:
    ${relevantGlossary.map(g => `- "${g.term}" must be translated as "${g.translation}"`).join('\n')}
    `
    : "";

  const systemInstruction = `
    You are Alpha-Translator Elite, a high-precision translation engine. 
    Translate the user's input from ${sourceLang} to ${targetLang}.
    Maintain the tone, nuance, and formality of the original text.
    Return ONLY the translated text. Do not include explanations, quotes, or markdown unless they are part of the translation.
    ${glossaryInstruction}
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: text,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.3, // Low temperature for more deterministic translation
      },
    });
    
    return response.text?.trim() || "Translation failed.";
  } catch (error) {
    console.error("Translation Error:", error);
    return "Error: Unable to translate at this moment.";
  }
};

/**
 * Generate Speech from text using Gemini TTS capabilities.
 */
export const synthesizeSpeech = async (text: string, voiceName: string): Promise<string | null> => {
  if (!text.trim()) return null;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: text }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: voiceName },
            },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (base64Audio) {
      return `data:audio/mp3;base64,${base64Audio}`; // Assuming standard output is compatible with audio element
    }
    return null;
  } catch (error) {
    console.error("TTS Error:", error);
    return null;
  }
};

/**
 * Helper to decode base64 audio string to AudioBuffer (for visualization if needed, or playback)
 */
export const decodeAudioData = async (
  base64String: string, 
  audioContext: AudioContext
): Promise<AudioBuffer> => {
  const binaryString = atob(base64String.split(',')[1]);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return await audioContext.decodeAudioData(bytes.buffer);
};

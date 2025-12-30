
import { GoogleGenAI, Type, Modality } from "@google/genai";

// 辅助函数：将 base64 转换为 Uint8Array
function decodeBase64(base64: string) {
  const binaryString = atob(base64);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

// 辅助函数：解码 PCM 数据到 AudioBuffer
export async function decodePcmToBuffer(
  base64Data: string,
  audioContext: AudioContext
): Promise<AudioBuffer> {
  const data = decodeBase64(base64Data);
  const dataInt16 = new Int16Array(data.buffer);
  const numChannels = 1;
  const sampleRate = 24000;
  const frameCount = dataInt16.length / numChannels;
  const buffer = audioContext.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

export const getMoodRecommendation = async (
  mood: string, 
  personaSystemPrompt?: string
): Promise<{ message: string, soundId: string }> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) throw new Error("API Key missing");

  const ai = new GoogleGenAI({ apiKey });
  const prompt = `
    ${personaSystemPrompt ? `System Instruction: ${personaSystemPrompt}` : ''}
    User input: "${mood}".
    Available sound IDs: ['rain', 'forest', 'ocean', 'fire', 'wind', 'birds', 'night', 'cafe'].
    Task:
    1. Select the most appropriate sound ID.
    2. Write a short, healing one-sentence response in Chinese.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          message: { type: Type.STRING },
          soundId: { type: Type.STRING }
        },
        required: ["message", "soundId"]
      }
    }
  });

  return JSON.parse(response.text || "{}");
};

export const generateSpeech = async (text: string, voiceName: string): Promise<string> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) throw new Error("API Key missing");

  const ai = new GoogleGenAI({ apiKey });
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName },
        },
      },
    },
  });

  const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  if (!base64Audio) throw new Error("Failed to generate audio");
  return base64Audio;
};

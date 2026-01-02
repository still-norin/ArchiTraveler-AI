
import { GoogleGenAI, Type, Modality } from "@google/genai";
import { LandmarkInfo, GroundingChunk } from "../types";

const API_KEY = process.env.API_KEY || "";

export const identifyLandmark = async (base64Image: string): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: API_KEY });
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: {
      parts: [
        { inlineData: { data: base64Image, mimeType: 'image/jpeg' } },
        { text: "Identify this landmark. Provide ONLY the name and city of the landmark. If it's not a landmark, say 'Unknown location'." }
      ]
    }
  });
  return response.text || "Unknown Landmark";
};

export const researchLandmark = async (landmarkName: string): Promise<{ history: string, sources: { uri: string; title: string }[], mapUrl?: string }> => {
  const ai = new GoogleGenAI({ apiKey: API_KEY });
  // Using gemini-2.5-flash as it supports googleMaps grounding tool
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: `Tell me the rich architectural history and cultural significance of ${landmarkName}. Keep it under 150 words and very engaging, as if you are a professional tour guide. Also, ensure you find its exact location on Google Maps.`,
    config: {
      tools: [{ googleSearch: {} }, { googleMaps: {} }],
    },
  });

  const history = response.text || "Information unavailable.";
  const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks as GroundingChunk[] || [];
  
  const sources = chunks
    .filter(chunk => chunk.web)
    .map(chunk => ({
      uri: chunk.web!.uri,
      title: chunk.web!.title
    }));

  const mapChunk = chunks.find(chunk => chunk.maps);
  const mapUrl = mapChunk?.maps?.uri;

  return { history, sources, mapUrl };
};

export const generateNarration = async (text: string): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: API_KEY });
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text: `Read this in a warm, welcoming, and knowledgeable British narrator voice: ${text}` }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: 'Kore' },
        },
      },
    },
  });

  const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  if (!base64Audio) throw new Error("Audio generation failed");
  return base64Audio;
};

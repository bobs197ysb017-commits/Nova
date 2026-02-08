import { GoogleGenAI, Modality, Type } from "@google/genai";
import { AppMode, Attachment, GroundingChunk } from "../types";

// NOTE: API Key is managed via process.env.API_KEY
// In a real deployed app, you'd handle this securely.
// For this environment, we assume it's injected.

const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) throw new Error("API Key not found");
  return new GoogleGenAI({ apiKey });
};

export const generateResponse = async (
  prompt: string,
  mode: AppMode,
  attachments: Attachment[] = [],
  location?: { lat: number; lng: number },
  imageGenConfig?: { aspectRatio: string }
) => {
  const ai = getClient();
  let modelName = 'gemini-3-flash-preview';
  let tools: any[] | undefined = undefined;
  let toolConfig: any | undefined = undefined;
  let config: any = {};
  let systemInstruction: string | undefined = undefined;

  // Determine Model and Config based on Mode & Attachments
  
  // 1. Handle Attachments specifics first
  const hasImage = attachments.some(a => a.type === 'image');
  const hasVideo = attachments.some(a => a.type === 'video');
  const hasAudio = attachments.some(a => a.type === 'audio');

  if (hasVideo) {
    // "You MUST add video understanding to the app using model gemini-3-pro-preview"
    modelName = 'gemini-3-pro-preview';
  } else if (hasAudio) {
    // "You MUST add audio transcription to the app using model gemini-3-flash-preview"
    modelName = 'gemini-3-flash-preview';
    // If it's just transcription, we might append specific instructions, but the model handles it well.
    systemInstruction = "Transcribe the audio and respond to any questions within it.";
  } else if (hasImage) {
     // Check if we are in "Image Edit" intent (usually determined by user choice, here implied by mode or context)
     // But strictly following prompt: "Analyze images... using gemini-3-pro-preview"
     // "Edit images... using Gemini 2.5 Flash Image"
     // We will use the AppMode to decide intent for images if not explicit.
     
     // If user specifically asked to generate/edit, we might use different logic.
     // For now, let's assume if it's mixed with general chat, it's analysis unless specified.
     modelName = 'gemini-3-pro-preview'; 
  }

  // 2. Handle specific Modes (overrides defaults if no specific media requirements force a model)
  if (!hasVideo && !hasAudio) { // Only override if not locked by media type
    switch (mode) {
      case AppMode.FAST:
        modelName = 'gemini-flash-lite-latest';
        break;
      case AppMode.SMART_SEARCH:
        modelName = 'gemini-3-flash-preview';
        tools = [{ googleSearch: {} }];
        break;
      case AppMode.LOCAL_GUIDE:
        // "Use gemini-2.5-flash (with googleMaps tool)"
        modelName = 'gemini-2.5-flash';
        tools = [{ googleMaps: {} }];
        if (location) {
          toolConfig = {
            retrievalConfig: {
              latLng: {
                latitude: location.lat,
                longitude: location.lng
              }
            }
          };
        }
        break;
      case AppMode.DEEP_THINK:
        modelName = 'gemini-3-pro-preview';
        config.thinkingConfig = { thinkingBudget: 32768 };
        // "Do not set maxOutputTokens"
        break;
      case AppMode.IMAGE_GEN:
        // This is handled by a separate function usually, but if prompt flows here:
        modelName = 'gemini-3-pro-image-preview';
        break;
    }
  }

  // 3. Special Case: Image Editing
  // If we have an image and the user wants to "edit", we must use gemini-2.5-flash-image
  // We can detect this if the prompt contains keywords or we can add an "Edit Mode" to AppMode.
  // For simplicity, if AppMode is IMAGE_GEN and there is an attachment, we treat it as edit.
  if (mode === AppMode.IMAGE_GEN && hasImage) {
      modelName = 'gemini-2.5-flash-image';
  }

  // Prepare Contents
  const parts: any[] = [];
  
  // Add attachments
  for (const att of attachments) {
    if (att.type === 'image' || att.type === 'video' || att.type === 'audio') {
      parts.push({
        inlineData: {
          mimeType: att.mimeType,
          data: att.data
        }
      });
    }
  }
  
  // Add text
  parts.push({ text: prompt });

  // Execute Request
  try {
    // Handle Image Generation / Editing separately if needed
    if (mode === AppMode.IMAGE_GEN && !hasImage) {
        // Generation
        // "You MUST add image generation ... using model gemini-3-pro-image-preview"
        // Using generateContent for generation as per docs for new models if applicable, 
        // OR standard text-to-image. The docs say:
        // "Call generateContent to generate images with nano banana series models"
        // gemini-3-pro-image-preview is listed as a model to use.
        
        const imgConfig = {
            imageConfig: {
                aspectRatio: imageGenConfig?.aspectRatio || "1:1",
                imageSize: "1K"
            }
        };

        const result = await ai.models.generateContent({
            model: 'gemini-3-pro-image-preview',
            contents: { parts },
            config: imgConfig,
        });
        
        // Extract Image
        const generatedParts = result.candidates?.[0]?.content?.parts;
        let generatedImage = null;
        let textResponse = "";

        if (generatedParts) {
            for (const part of generatedParts) {
                if (part.inlineData) {
                    generatedImage = part.inlineData.data;
                } else if (part.text) {
                    textResponse += part.text;
                }
            }
        }
        return { text: textResponse, image: generatedImage };

    } else if (mode === AppMode.IMAGE_GEN && hasImage) {
        // Editing
        // "Use Gemini 2.5 Flash Image"
        const result = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: { parts },
        });
         // Extract Image
         const generatedParts = result.candidates?.[0]?.content?.parts;
         let generatedImage = null;
         let textResponse = "";
 
         if (generatedParts) {
             for (const part of generatedParts) {
                 if (part.inlineData) {
                     generatedImage = part.inlineData.data;
                 } else if (part.text) {
                     textResponse += part.text;
                 }
             }
         }
         return { text: textResponse, image: generatedImage };
    }

    // Standard Text/Multimodal Generation
    const response = await ai.models.generateContent({
      model: modelName,
      contents: { parts },
      config: {
        ...config,
        tools,
        toolConfig,
        systemInstruction,
      },
    });

    const text = response.text || "";
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks as GroundingChunk[] | undefined;

    return { text, groundingChunks };

  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};

export const generateSpeech = async (text: string) => {
  const ai = getClient();
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-preview-tts',
    contents: [{ parts: [{ text }] }],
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
  return base64Audio;
};

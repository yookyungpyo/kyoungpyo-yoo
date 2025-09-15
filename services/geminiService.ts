/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import { GoogleGenAI, GenerateContentResponse, Modality, Type } from "@google/genai";

const dataUrlToParts = (dataUrl: string) => {
    const arr = dataUrl.split(',');
    if (arr.length < 2) throw new Error("Invalid data URL");
    const mimeMatch = arr[0].match(/:(.*?);/);
    if (!mimeMatch || !mimeMatch[1]) throw new Error("Could not parse MIME type from data URL");
    return { mimeType: mimeMatch[1], data: arr[1] };
}

const dataUrlToPart = (dataUrl: string) => {
    const { mimeType, data } = dataUrlToParts(dataUrl);
    return { inlineData: { mimeType, data } };
}

const handleApiResponse = (response: GenerateContentResponse): string => {
    if (response.promptFeedback?.blockReason) {
        const { blockReason, blockReasonMessage } = response.promptFeedback;
        const errorMessage = `Request was blocked. Reason: ${blockReason}. ${blockReasonMessage || ''}`;
        throw new Error(errorMessage);
    }

    // Find the first image part in any candidate
    for (const candidate of response.candidates ?? []) {
        const imagePart = candidate.content?.parts?.find(part => part.inlineData);
        if (imagePart?.inlineData) {
            const { mimeType, data } = imagePart.inlineData;
            return `data:${mimeType};base64,${data}`;
        }
    }

    const finishReason = response.candidates?.[0]?.finishReason;
    if (finishReason && finishReason !== 'STOP') {
        const errorMessage = `Image generation stopped unexpectedly. Reason: ${finishReason}. This often relates to safety settings.`;
        throw new Error(errorMessage);
    }
    const textFeedback = response.text?.trim();
    const errorMessage = `The AI model did not return an image. ` + (textFeedback ? `The model responded with text: "${textFeedback}"` : "This can happen due to safety filters or if the request is too complex. Please try a different image.");
    throw new Error(errorMessage);
};

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });
const imageModel = 'gemini-2.5-flash-image-preview';
const textModel = 'gemini-2.5-flash';

export const applyStyleToImage = async (baseImageUrl: string, prompt: string): Promise<string> => {
    const imagePart = dataUrlToPart(baseImageUrl);
    
    const fullPrompt = `You are a professional product photographer and advertising expert. Your task is to take the user-provided product image and regenerate it according to the following style instructions.
    
    **Instructions:**
    ${prompt}
    
    **Crucial Rules:**
    1.  The core product from the original image MUST be perfectly preserved. Do not change the product itself, only its setting and lighting.
    2.  The output must be a photorealistic, high-resolution image suitable for an ad campaign.
    3.  Return ONLY the final image. Do not add any text or annotations.`;

    const response = await ai.models.generateContent({
        model: imageModel,
        contents: { parts: [imagePart, { text: fullPrompt }] },
        config: {
            responseModalities: [Modality.IMAGE, Modality.TEXT],
        },
    });
    return handleApiResponse(response);
};

export const generateAdCopy = async (baseImageUrl: string, brandName: string, domainName: string): Promise<{ headline: string; body: string; cta: string }> => {
    const imagePart = dataUrlToPart(baseImageUrl);
    const prompt = `You are an expert marketing copywriter. Analyze the product in the image. Based on the product, the brand name "${brandName}", and the website "${domainName}", generate compelling ad copy.
    
    Provide a catchy headline, a short descriptive body, and a clear call-to-action.
    
    IMPORTANT: Respond with ONLY a valid JSON object with the keys "headline", "body", and "cta". Do not include markdown formatting like \`\`\`json.`;

    const response = await ai.models.generateContent({
        model: textModel,
        contents: { parts: [imagePart, { text: prompt }] },
    });

    const jsonText = response.text.trim();
    try {
        // Defensively remove markdown fences in case the model ignores the instruction
        const cleanedJson = jsonText.replace(/^```json\n?/, '').replace(/\n?```$/, '');
        return JSON.parse(cleanedJson);
    } catch (e) {
        console.error("Failed to parse JSON from Gemini:", jsonText);
        throw new Error("Could not generate ad copy. The model returned an invalid format.");
    }
};
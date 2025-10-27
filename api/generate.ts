// This file is a server-side only file.
// It will be handled by a serverless function when deployed.
import { GoogleGenAI, Type, Modality } from "@google/genai";
import type { GeneratedContent, SocialContent } from '../types';

// --- SERVER-SIDE ONLY AI LOGIC ---
// This code is similar to the original geminiService.ts, but it's designed
// to run on a server, not in the browser.

const getAiClient = () => {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
        throw new Error("API_KEY environment variable is not set.");
    }
    return new GoogleGenAI({ apiKey });
}

const parseJsonFromResponse = <T>(text: string): T => {
    const match = text.match(/```json\s*([\s\S]*?)\s*```|({[\s\S]*})/);
    if (!match) {
        throw new Error("The model returned an unexpected text format. Please try again.");
    }
    const jsonString = match[1] || match[2];
    try {
        return JSON.parse(jsonString) as T;
    } catch (e) {
        console.error("Failed to parse JSON:", jsonString);
        throw new Error("Failed to parse JSON from the model's response.");
    }
};

const ensureCompleteContent = (partial: Partial<GeneratedContent>): GeneratedContent => {
    const titles = (Array.isArray(partial.titles) ? partial.titles : [])
        .filter(t => t && typeof t === 'object' && typeof t.title === 'string')
        .map(t => ({ title: t.title, viralityScore: t.viralityScore || 'N/A' }));

    return {
        titles: titles.length > 0 ? titles : [{ title: "AI failed to generate a title.", viralityScore: "0/100" }],
        description: typeof partial.description === 'string' ? partial.description : '',
        hashtags: Array.isArray(partial.hashtags) ? partial.hashtags.filter(h => typeof h === 'string') : [],
        tags: Array.isArray(partial.tags) ? partial.tags.filter(t => typeof t === 'string') : [],
        thumbnailImage: typeof partial.thumbnailImage === 'string' ? partial.thumbnailImage : '',
    };
};

const ensureCompleteSocialContent = (partial: Partial<SocialContent>): SocialContent => {
    return {
        caption: typeof partial.caption === 'string' ? partial.caption : '',
        hashtags: Array.isArray(partial.hashtags) ? partial.hashtags.filter(h => typeof h === 'string') : [],
    };
};

const getBase64Data = (dataUrl: string): string => dataUrl.split(',')[1] ?? dataUrl;
const getMimeType = (dataUrl: string): string => dataUrl.match(/^data:(.*?);/)?.[1] ?? 'image/jpeg';


const generateThumbnail = async (
    topic: string,
    stylePrompt: string,
    userImage: string | null,
    bestTitle: string
): Promise<string> => {
    const textOnThumbnail = bestTitle.length > 50 ? bestTitle.substring(0, 47) + '...' : bestTitle;

    let promptParts: any[] = [
        {
            text: `**Strict Thumbnail Generation Mandate**
            **Goal:** Create a 16:9 YouTube thumbnail for a video titled "${textOnThumbnail}" about the topic "${topic}".
            **Creative Direction:** ${stylePrompt || 'Vibrant, high-contrast, and professional.'}
            **Text:** Embed the exact phrase "${textOnThumbnail}" onto the image. The text must be large, bold, and easily readable.
            **Critical Requirement:** The final image must be safe-for-work and advertiser-friendly.`
        }
    ];

    if (userImage) {
        promptParts.push({ text: `**User Photo Integration Mandate:** Expertly cut the person out from their original background and place them onto a new, dynamically generated background that fits the theme. Apply professional effects.` });
        promptParts.push({ inlineData: { data: getBase64Data(userImage), mimeType: getMimeType(userImage) } });
    }

    try {
        const ai = getAiClient();
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: { parts: promptParts },
            config: { responseModalities: [Modality.IMAGE] },
        });

        for (const part of response.candidates[0].content.parts) {
            if (part.inlineData) {
                return part.inlineData.data;
            }
        }
        throw new Error("The model did not return an image.");
    } catch (error: any) {
        console.error("Thumbnail generation failed:", error);
        throw new Error("Could not generate thumbnail due to safety concerns or model error.");
    }
};

// --- API Handler ---
// This function will be triggered for any request to /api/generate
export default async function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method Not Allowed' });
    }

    try {
        const ai = getAiClient();
        const { action, ...body } = req.body;

        switch (action) {
            case 'initial': {
                const { topic, stylePrompt, userImage } = body;
                const textPrompt = `As a "Viral Strategist" AI, create a complete ENGLISH YouTube content package for the topic: "${topic}". Style: "${stylePrompt || 'Engaging'}". Your response must be a single, valid JSON object.`;
                const textContentResponse = await ai.models.generateContent({
                    model: "gemini-2.5-pro", contents: textPrompt,
                    config: {
                        responseMimeType: "application/json",
                        responseSchema: {
                            type: Type.OBJECT,
                            properties: {
                                titles: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { title: { type: Type.STRING }, viralityScore: { type: Type.STRING } } } },
                                description: { type: Type.STRING },
                                hashtags: { type: Type.ARRAY, items: { type: Type.STRING } },
                                tags: { type: Type.ARRAY, items: { type: Type.STRING } },
                            },
                            required: ["titles", "description", "hashtags", "tags"]
                        },
                    },
                });
                const parsedTextContent = ensureCompleteContent(parseJsonFromResponse<Partial<GeneratedContent>>(textContentResponse.text));
                let thumbnailImage = '';
                try {
                    const bestTitle = (parsedTextContent.titles[0]?.title) || topic;
                    thumbnailImage = await generateThumbnail(topic, stylePrompt, userImage, bestTitle);
                } catch (e) { console.error("Thumbnail generation failed but continuing."); }
                
                const finalContent = { ...parsedTextContent, thumbnailImage };
                return res.status(200).json(finalContent);
            }

            case 'regenerate': {
                 const { section, topic, stylePrompt, userImage, existingContent } = body;
                 const bestTitle = (existingContent.titles[0]?.title) || topic;

                if (section === 'thumbnailImage') {
                    const thumbnailImage = await generateThumbnail(topic, stylePrompt, userImage, bestTitle);
                    return res.status(200).json({ thumbnailImage });
                }

                const textPrompt = `Regenerate only the "${section}" part in ENGLISH for a video about "${topic}". Style: "${stylePrompt || 'engaging'}". Respond with a JSON object with a key for only the regenerated section.`;
                const response = await ai.models.generateContent({ model: "gemini-2.5-flash", contents: textPrompt });
                const parsed = parseJsonFromResponse<Partial<GeneratedContent>>(response.text);
                const finalContent = ensureCompleteContent({ ...existingContent, ...parsed });
                return res.status(200).json(finalContent);
            }

            case 'social': {
                const { platform, topic, content } = body;
                const prompt = `Adapt the YouTube content about "${topic}" for ${platform} in ENGLISH. The main title is: "${content.titles[0]?.title}". Create a short, engaging caption and relevant hashtags. Respond with a JSON object with "caption" and "hashtags" keys.`;
                const response = await ai.models.generateContent({ model: 'gemini-2.5-flash', contents: prompt });
                const parsed = parseJsonFromResponse<Partial<SocialContent>>(response.text);
                const finalContent = ensureCompleteSocialContent(parsed);
                return res.status(200).json(finalContent);
            }

            default:
                return res.status(400).json({ error: 'Invalid action' });
        }
    } catch (error) {
        console.error('API Error:', error);
        return res.status(500).json({ error: error.message || 'An internal server error occurred' });
    }
}

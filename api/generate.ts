
// This file is a server-side only file.
// It will be handled by a serverless function when deployed.
import { GoogleGenAI, Type, Modality } from "@google/genai";
import type { GeneratedContent, SocialContent, TitleWithScore, AspectRatio } from '../src/types';

// --- SERVER-SIDE ONLY AI LOGIC ---
const getAiClient = () => {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
        throw new Error("API_KEY environment variable is not set.");
    }
    return new GoogleGenAI({ apiKey });
}

const parseJsonFromResponse = <T>(text: string): T => {
    // More robust regex to find JSON block
    const match = text.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
    if (!match || !match[1]) {
         try {
            // Fallback for cases where the model doesn't use markdown
            return JSON.parse(text) as T;
        } catch (e) {
            console.error("Failed to parse JSON directly and no markdown block found. Raw text:", text);
            throw new Error("The AI returned an unexpected text format. Please try again.");
        }
    }
    const jsonString = match[1];
    try {
        return JSON.parse(jsonString) as T;
    } catch (e) {
        console.error("Failed to parse JSON from markdown block:", jsonString);
        throw new Error("Failed to parse the JSON returned by the AI.");
    }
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
    thumbnailPrompt: string,
    aspectRatio: AspectRatio,
): Promise<{ thumbnailImage: string }> => {
    let promptParts: any[] = [
        {
            text: `**Strict Thumbnail Generation Mandate**
            **Goal:** Create a visually striking, professional ${aspectRatio} social media thumbnail.
            **Primary Subject/Action:** ${thumbnailPrompt}
            **Overall Theme/Context:** ${topic}
            **General Artistic Style:** ${stylePrompt || 'Vibrant, high-contrast, and eye-catching.'}
            **Text:** If text is mentioned in the prompt, it must be LARGE, BOLD, and instantly readable.
            **Composition:** The most important elements must be clear and impactful. Use principles of good design.
            **Critical Requirement:** The final image must be safe-for-work and advertiser-friendly. The aspect ratio must be strictly ${aspectRatio}.`
        }
    ];

    if (userImage) {
        promptParts.push({ text: `**User Photo Integration Mandate:** Expertly cut the person out from their original background and place them onto a new, dynamically generated background that fits the theme. Apply professional effects like lighting and color grading to make them look like they belong in the scene.` });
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
                return { thumbnailImage: part.inlineData.data };
            }
        }
        // If loop completes without returning, it means no image was found.
        throw new Error("The model did not return an image. This could be due to a safety policy violation or an empty response. Please refine your prompt.");
    } catch (error: any) {
        console.error("Thumbnail generation failed:", error.message);
        // Return an empty string in an object to signify failure to the frontend.
        return { thumbnailImage: '' };
    }
};

const generateTextContent = async (topic: string, stylePrompt: string): Promise<Omit<GeneratedContent, 'thumbnailImage'>> => {
    const ai = getAiClient();
    const textPrompt = `As a "Viral Strategist" AI, create a complete ENGLISH YouTube content package for the topic: "${topic}". Style: "${stylePrompt || 'Engaging'}". Your response must be a single, valid JSON object.`;
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash", 
        contents: textPrompt,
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
    return parseJsonFromResponse<Omit<GeneratedContent, 'thumbnailImage'>>(response.text);
}


// --- API Handler ---
export default async function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method Not Allowed' });
    }

    try {
        const ai = getAiClient();
        const { action, ...body } = req.body;

        switch (action) {
            case 'generateText': {
                const { topic, stylePrompt } = body;
                const textContent = await generateTextContent(topic, stylePrompt);
                return res.status(200).json(textContent);
            }

            case 'generateThumbnail': {
                const { topic, stylePrompt, userImage, thumbnailPrompt, aspectRatio } = body;
                const thumbnailResult = await generateThumbnail(topic, stylePrompt, userImage, thumbnailPrompt, aspectRatio);
                return res.status(200).json(thumbnailResult);
            }
            
            case 'regenerate': {
                 const { section, topic, stylePrompt, userImage, existingContent, thumbnailPrompt, aspectRatio } = body;
                 
                if (section === 'thumbnailImage') {
                    const newThumbnail = await generateThumbnail(topic, stylePrompt, userImage, thumbnailPrompt || 'A new, different version of the thumbnail', aspectRatio);
                    return res.status(200).json(newThumbnail);
                }
                
                const bestTitle = (existingContent.titles[0]?.title) || topic;
                const textPrompt = `Regenerate only the "${section}" part in ENGLISH for a video about "${topic}". The main title is "${bestTitle}". Style: "${stylePrompt || 'engaging'}". Respond with a JSON object with a key for only the regenerated section.`;
                const response = await ai.models.generateContent({ 
                    model: "gemini-2.5-flash", 
                    contents: textPrompt,
                    config: { responseMimeType: "application/json" }
                });
                
                const parsed = parseJsonFromResponse<Partial<GeneratedContent>>(response.text);
                return res.status(200).json(parsed);
            }

            case 'social': {
                const { platform, topic, content } = body;
                const prompt = `Adapt the YouTube content about "${topic}" for ${platform} in ENGLISH. The main title is: "${content.titles[0]?.title}". Create a short, engaging caption and relevant hashtags. Respond with a JSON object with "caption" and "hashtags" keys.`;
                const response = await ai.models.generateContent({ 
                    model: 'gemini-2.5-flash', 
                    contents: prompt,
                    config: { responseMimeType: "application/json" }
                });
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

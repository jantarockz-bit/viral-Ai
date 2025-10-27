import { GoogleGenAI, Type, Modality } from "@google/genai";
import type { GeneratedContent, SocialContent, TitleWithScore } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// --- ROBUST PARSING AND VALIDATION UTILITIES ---

/**
 * Strips markdown and extracts the first valid JSON object from a string.
 */
const parseJsonFromResponse = <T>(text: string): T => {
    const match = text.match(/```json\s*([\s\S]*?)\s*```|({[\s\S]*})/);
    if (!match) {
        throw new Error("मॉडल ने एक अप्रत्याशित टेक्स्ट प्रारूप लौटाया। कृपया पुन: प्रयास करें।");
    }
    // Use the first non-null capture group
    const jsonString = match[1] || match[2];
    try {
        return JSON.parse(jsonString) as T;
    } catch (e) {
        console.error("Failed to parse JSON:", jsonString);
        throw new Error("मॉडल प्रतिक्रिया से JSON पार्स करने में विफल रहा।");
    }
};

/**
 * Ensures the generated content object has all required fields, providing safe defaults.
 * This is a critical function to prevent crashes from malformed AI responses.
 */
const ensureCompleteContent = (partial: Partial<GeneratedContent>): GeneratedContent => {
    const titles = (Array.isArray(partial.titles) ? partial.titles : [])
        .filter(t => t && typeof t === 'object' && typeof t.title === 'string') // Ensure titles are valid
        .map(t => ({ title: t.title, viralityScore: t.viralityScore || 'N/A' }));

    return {
        titles: titles.length > 0 ? titles : [{ title: "AI शीर्षक बनाने में विफल रहा। कृपया पुनः प्रयास करें।", viralityScore: "0/100" }],
        description: typeof partial.description === 'string' ? partial.description : '',
        hashtags: Array.isArray(partial.hashtags) ? partial.hashtags.filter(h => typeof h === 'string') : [],
        tags: Array.isArray(partial.tags) ? partial.tags.filter(t => typeof t === 'string') : [],
        thumbnailImage: typeof partial.thumbnailImage === 'string' ? partial.thumbnailImage : '',
    };
};

/**
 * Ensures the social media content object has all required fields.
 */
const ensureCompleteSocialContent = (partial: Partial<SocialContent>): SocialContent => {
    return {
        caption: typeof partial.caption === 'string' ? partial.caption : '',
        hashtags: Array.isArray(partial.hashtags) ? partial.hashtags.filter(h => typeof h === 'string') : [],
    };
};


// --- HELPER FUNCTIONS ---
const getBase64Data = (dataUrl: string): string => dataUrl.split(',')[1] ?? dataUrl;
const getMimeType = (dataUrl: string): string => dataUrl.match(/^data:(.*?);/)?.[1] ?? 'image/jpeg';


// --- CORE AI GENERATION LOGIC ---

const generateThumbnail = async (
    topic: string,
    stylePrompt: string,
    userImage: string | null,
    bestTitle: string
): Promise<string> => {
    const textOnThumbnail = bestTitle.length > 50 ? bestTitle.substring(0, 47) + '...' : bestTitle;

    let promptParts: any[] = [
        {
            text: `**कठोर थंबनेल निर्माण आदेश**
            **लक्ष्य:** "${topic}" विषय पर आधारित "${textOnThumbnail}" शीर्षक वाले वीडियो के लिए एक 16:9 यूट्यूब थंबनेल बनाएं।
            **रचनात्मक दिशा:** ${stylePrompt || 'जीवंत, उच्च-विपरीत, और पेशेवर।'}
            **टेक्स्ट:** छवि पर "${textOnThumbnail}" वाक्यांश को सटीक रूप से एम्बेड करें। टेक्स्ट बड़ा, बोल्ड और आसानी से पठनीय होना चाहिए। एक उच्च-विपरीत रंग योजना का उपयोग करें (जैसे, गहरे आउटलाइन के साथ चमकदार टेक्स्ट)।
            **छवि शैली:** समग्र छवि गतिशील और आकर्षक होनी चाहिए, जिसे क्लिक-थ्रू दर को अधिकतम करने के लिए डिज़ाइन किया गया हो।
            **महत्वपूर्ण आवश्यकता:** अंतिम छवि सभी दर्शकों के लिए सुरक्षित और विज्ञापनदाता-अनुकूल होनी चाहिए।
            
            **हिंदी टेक्स्ट के लिए (यदि लागू हो):**
            **कठोर हिंदी टाइपोग्राफी आदेश:** टेक्स्ट सटीकता आपकी #1 प्राथमिकता है। आपको 100% सही व्याकरणिक प्रतिपादन सुनिश्चित करना होगा।
            1.  **शिरोरेखा:** प्रत्येक पूर्ण शब्द के ऊपर की क्षैतिज रेखा निरंतर होनी चाहिए।
            2.  **मात्राएं:** सभी स्वर चिह्न सही ढंग से रखे और बनाए जाने चाहिए।
            3.  **फ़ॉन्ट शैली:** एक स्वच्छ, बोल्ड, ब्लॉक-शैली देवनागरी फ़ॉन्ट का उपयोग करें।
            4.  **प्रूफ़रीड:** समाप्त करने से पहले, आपको यह गारंटी देने के लिए कि यह 100% सटीक है, छवि पर उत्पन्न टेक्स्ट को आंतरिक रूप से प्रूफ़रीड करना होगा।`
        }
    ];

    if (userImage) {
        promptParts.push({
            text: `**उपयोगकर्ता फोटो एकीकरण आदेश:**
            आपको निर्माता की एक तस्वीर प्रदान की गई है। आपका प्राथमिक कार्य एक पेशेवर डिजिटल कलाकार के रूप में कार्य करना है।
            1.  व्यक्ति को उसके मूल पृष्ठभूमि से विशेषज्ञ रूप से काटें।
            2.  व्यक्ति के कटआउट को एक नई, गतिशील रूप से उत्पन्न पृष्ठभूमि पर रखें जो वीडियो के विषय और मिजाज के अनुकूल हो।
            3.  व्यक्ति को नए दृश्य में सहजता से मिलाने के लिए पेशेवर प्रभाव (जैसे, प्रकाश, चमक) लागू करें।
            उपयोगकर्ता की तस्वीर थंबनेल का केंद्रीय फोकस होनी चाहिए।`
        });
        promptParts.push({
            inlineData: {
                data: getBase64Data(userImage),
                mimeType: getMimeType(userImage),
            },
        });
    }

    try {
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
        throw new Error("मॉडल ने कोई छवि नहीं लौटाई।");
    } catch (error: any) {
        console.error("Thumbnail generation failed:", error);
        // Return an empty string to signify failure without crashing the app.
        throw new Error("थंबनेल नहीं बनाया जा सका। मॉडल को प्रॉम्प्ट या दी गई छवि के साथ सुरक्षा संबंधी चिंताएं हो सकती हैं।");
    }
};

export const generateInitialContent = async (
  topic: string,
  stylePrompt: string,
  userImage: string | null
): Promise<GeneratedContent> => {
    const textPrompt = `एक "वायरल रणनीतिकार" AI के रूप में, आपका लक्ष्य विषय: "${topic}" के लिए 99% वायरल क्षमता वाला एक संपूर्ण HINDI यूट्यूब कंटेंट पैकेज बनाना है।
    वांछित शैली/टोन है: "${stylePrompt || 'आकर्षक, जानकारीपूर्ण, और अत्यधिक क्लिक करने योग्य'}।
    सर्वश्रेष्ठ संभव मेटाडेटा बनाने के लिए प्रतियोगी रणनीतियों और वर्तमान रुझानों का विश्लेषण करें। हैशटैग और टैग के लिए, भारतीय दर्शकों के लिए प्रासंगिक उच्च-यातायात खोज कीवर्ड के आधार पर हिंदी, हिंग्लिश और अंग्रेजी का एक रणनीतिक मिश्रण प्रदान करें।
    
    महत्वपूर्ण: आपकी पूरी प्रतिक्रिया हिंदी में होनी चाहिए (शीर्षक, विवरण, आदि)। आपको अपनी प्रतिक्रिया एक एकल, मान्य JSON ऑब्जेक्ट के रूप में प्रदान करनी होगी जो दिए गए स्कीमा का कड़ाई से पालन करता है। कोई अतिरिक्त टेक्स्ट या मार्कडाउन स्वरूपण न जोड़ें।`;

    const textContentResponse = await ai.models.generateContent({
        model: "gemini-2.5-pro",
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
    
    const parsedTextContent = ensureCompleteContent(parseJsonFromResponse<Partial<GeneratedContent>>(textContentResponse.text));

    let thumbnailImage = '';
    try {
        const bestTitle = (parsedTextContent.titles[0]?.title) || topic;
        thumbnailImage = await generateThumbnail(topic, stylePrompt, userImage, bestTitle);
    } catch (e: any) {
        console.error("Initial thumbnail generation failed:", e.message);
        // Allow the function to continue, returning text content with an empty thumbnail
    }

    return { ...parsedTextContent, thumbnailImage };
};

export const regenerateSection = async (
  section: keyof GeneratedContent,
  topic: string,
  stylePrompt: string,
  userImage: string | null,
  existingContent: GeneratedContent
): Promise<Partial<GeneratedContent>> => {
    const bestTitle = (existingContent.titles[0]?.title) || topic;

    if (section === 'thumbnailImage') {
        const thumbnailImage = await generateThumbnail(topic, stylePrompt, userImage, bestTitle);
        return { thumbnailImage };
    }

    const textPrompt = `एक "वायरल रणनीतिकार" AI के रूप में, "${topic}" के बारे में एक वीडियो के लिए केवल "${section}" भाग को HINDI में फिर से बनाएं।
    शैली: "${stylePrompt || 'आकर्षक'}"।
    नई सामग्री को मौजूदा संस्करण से अलग और बेहतर बनाएं।
    महत्वपूर्ण: केवल पुनर्निर्मित अनुभाग के लिए कुंजी वाले एकल, मान्य JSON ऑब्जेक्ट के साथ प्रतिक्रिया दें।`;

    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: textPrompt
    });

    const parsed = parseJsonFromResponse<Partial<GeneratedContent>>(response.text);
    return ensureCompleteContent({ ...existingContent, ...parsed }); // Validate the partial response
};


export const generateSocialPost = async (
    platform: 'instagram' | 'facebook',
    topic: string,
    content: GeneratedContent
): Promise<SocialContent> => {
    const prompt = `एक विशेषज्ञ सोशल मीडिया मैनेजर के रूप में, "${topic}" के बारे में यूट्यूब सामग्री को ${platform} के लिए अनुकूलित करें और आउटपुट HINDI में लिखें।
    वर्तमान ${platform} के रुझानों, हैशटैग और एल्गोरिथम वरीयताओं का विश्लेषण करें।
    पहुंच और जुड़ाव को अधिकतम करने के लिए एक छोटा, आकर्षक, "अंगूठा-रोकने वाला" कैप्शन और अत्यधिक प्रासंगिक, ट्रेंडिंग हैशटैग की एक सूची बनाएं।
    प्राथमिक यूट्यूब शीर्षक है: "${content.titles[0]?.title}"।
    
    महत्वपूर्ण: "कैप्शन" और "हैशटैग" कुंजी के साथ एकल, मान्य JSON ऑब्जेक्ट के साथ प्रतिक्रिया दें।`;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt
    });
    
    const parsed = parseJsonFromResponse<Partial<SocialContent>>(response.text);
    return ensureCompleteSocialContent(parsed);
};

import type { GeneratedContent, SocialContent, AspectRatio } from '../types';

// Helper function to handle API requests to our own backend
const fetchFromApi = async (endpoint: string, body: object) => {
    // Client-side timeout to prevent infinite loading
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 40000); // 40 seconds

    try {
        const response = await fetch(`/api/${endpoint}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(body),
            signal: controller.signal, // Link controller to the request
        });

        clearTimeout(timeoutId); // Clear timeout if request succeeds

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'An unknown error occurred');
        }

        return response.json();
    } catch (error: any) {
        clearTimeout(timeoutId);
        if (error.name === 'AbortError') {
            throw new Error('The request timed out. The server might be busy. Please try again.');
        }
        throw error; // Re-throw other errors
    }
}

export const generateTextContent = async (
  topic: string,
  stylePrompt: string,
): Promise<Omit<GeneratedContent, 'thumbnailImage'>> => {
    return fetchFromApi('generate', { 
        action: 'generateText',
        topic, 
        stylePrompt,
    });
};

export const generateThumbnail = async (
  topic: string,
  stylePrompt: string,
  userImage: string | null,
  thumbnailPrompt: string,
  aspectRatio: AspectRatio,
): Promise<{ thumbnailImage: string }> => {
    return fetchFromApi('generate', { 
        action: 'generateThumbnail',
        topic, 
        stylePrompt, 
        userImage,
        thumbnailPrompt,
        aspectRatio,
    });
};

export const regenerateSection = async (
  section: keyof GeneratedContent,
  topic: string,
  stylePrompt: string,
  userImage: string | null,
  existingContent: GeneratedContent,
  thumbnailPrompt?: string, // Optional, only for thumbnails
  aspectRatio?: AspectRatio // Optional, only for thumbnails
): Promise<Partial<GeneratedContent>> => {
    return fetchFromApi('generate', {
        action: 'regenerate',
        section,
        topic,
        stylePrompt,
        userImage,
        existingContent,
        thumbnailPrompt,
        aspectRatio,
    });
};

export const generateSocialPost = async (
    platform: 'instagram' | 'facebook',
    topic: string,
    content: GeneratedContent
): Promise<SocialContent> => {
    return fetchFromApi('generate', {
        action: 'social',
        platform,
        topic,
        content
    });
};

import type { GeneratedContent, SocialContent } from '../types';

// Helper function to handle API requests to our own backend
const fetchFromApi = async (endpoint: string, body: object) => {
    const response = await fetch(`/api/${endpoint}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
    });

    if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'An unknown error occurred');
    }

    return response.json();
}

export const generateInitialContent = async (
  topic: string,
  stylePrompt: string,
  userImage: string | null
): Promise<GeneratedContent> => {
    return fetchFromApi('generate', { 
        action: 'initial',
        topic, 
        stylePrompt, 
        userImage 
    });
};

export const regenerateSection = async (
  section: keyof GeneratedContent,
  topic: string,
  stylePrompt: string,
  userImage: string | null,
  existingContent: GeneratedContent
): Promise<Partial<GeneratedContent>> => {
    return fetchFromApi('generate', {
        action: 'regenerate',
        section,
        topic,
        stylePrompt,
        userImage,
        existingContent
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
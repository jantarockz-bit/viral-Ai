import type { GeneratedContent, SocialContent, AspectRatio } from '../types';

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
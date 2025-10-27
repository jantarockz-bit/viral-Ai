import React from 'react';
import { ResultCard } from './ResultCard';
import { SocialPostCard } from './SocialPostCard';
import type { GeneratedContent, SocialContent, AspectRatio } from '../types';

type RegenerateSection = 'titles' | 'description' | 'hashtags' | 'tags' | 'thumbnailImage';

interface ResultDisplayProps {
  content: GeneratedContent;
  instagramContent: SocialContent | null;
  facebookContent: SocialContent | null;
  onRegenerate: (section: RegenerateSection, prompt?: string) => void;
  onGenerateSocial: (platform: 'instagram' | 'facebook') => void;
  regeneratingSection: RegenerateSection | null;
  isGeneratingSocial: 'instagram' | 'facebook' | null;
  isThumbnailLoading: boolean;
}

export const ResultDisplay: React.FC<ResultDisplayProps> = ({ 
  content, 
  instagramContent,
  facebookContent,
  onRegenerate, 
  onGenerateSocial,
  regeneratingSection,
  isGeneratingSocial,
  isThumbnailLoading,
}) => {
  return (
    <div className="mt-12 animate-fade-in-fast">
      {/* THUMBNAIL IS THE HERO */}
      <div className="mb-12">
          <ResultCard 
            title="Generated Thumbnail" 
            content={content.thumbnailImage || ''} 
            onRegenerate={(prompt) => onRegenerate('thumbnailImage', prompt)}
            isLoading={isThumbnailLoading} // Use dedicated thumbnail loading state
          />
      </div>

      {/* YouTube Content */}
      <h2 className="text-3xl md:text-4xl font-bold text-center text-yellow-400 font-orbitron tracking-wider animate-glow mb-8">
          Content Strategy
      </h2>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="lg:col-span-2">
            <ResultCard 
              title="Viral Titles" 
              content={content.titles || []} 
              onRegenerate={() => onRegenerate('titles')}
              isLoading={regeneratingSection === 'titles'}
            />
        </div>
        <div className="lg:col-span-2">
            <ResultCard 
              title="Optimized Description" 
              content={content.description || ''}
              onRegenerate={() => onRegenerate('description')}
              isLoading={regeneratingSection === 'description'}
            />
        </div>
         <div>
            <ResultCard 
              title="Trending Hashtags" 
              content={content.hashtags || []} 
              onRegenerate={() => onRegenerate('hashtags')}
              isLoading={regeneratingSection === 'hashtags'}
            />
        </div>
        <div>
            <ResultCard 
              title="SEO Tags" 
              content={content.tags || []} 
              onRegenerate={() => onRegenerate('tags')}
              isLoading={regeneratingSection === 'tags'}
            />
        </div>
      </div>

      {/* Social Media Section */}
      <div className="mt-16">
        <h2 className="text-3xl md:text-4xl font-bold text-center text-yellow-400 font-orbitron tracking-wider animate-glow mb-8">
          Optimize for Social Media
        </h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <SocialPostCard 
            platform="instagram"
            content={instagramContent}
            onGenerate={() => onGenerateSocial('instagram')}
            isLoading={isGeneratingSocial === 'instagram'}
          />
          <SocialPostCard 
            platform="facebook"
            content={facebookContent}
            onGenerate={() => onGenerateSocial('facebook')}
            isLoading={isGeneratingSocial === 'facebook'}
          />
        </div>
      </div>
    </div>
  );
};
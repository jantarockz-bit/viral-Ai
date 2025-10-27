
import React, { useState } from 'react';
import { Header } from './components/Header';
import { InputForm } from './components/InputForm';
import { ResultDisplay } from './components/ResultDisplay';
import { Loader } from './components/Loader';
import { DropdownMenu } from './components/DropdownMenu';
import { LiveUserCounter } from './components/LiveUserCounter';
import ErrorBoundary from './components/ErrorBoundary';

import {
  generateTextContent,
  generateThumbnail,
  regenerateSection,
  generateSocialPost,
} from './services/geminiService';
import type { GeneratedContent, SocialContent, AspectRatio } from './types';

function App() {
  const [topic, setTopic] = useState('');
  const [stylePrompt, setStylePrompt] = useState('');
  const [thumbnailPrompt, setThumbnailPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('16:9');
  const [userImage, setUserImage] = useState<string | null>(null);
  
  const [isLoading, setIsLoading] = useState(false);
  const [isThumbnailLoading, setIsThumbnailLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  
  const [generatedContent, setGeneratedContent] = useState<GeneratedContent | null>(null);
  const [instagramContent, setInstagramContent] = useState<SocialContent | null>(null);
  const [facebookContent, setFacebookContent] = useState<SocialContent | null>(null);
  
  const [regeneratingSection, setRegeneratingSection] = useState<keyof GeneratedContent | null>(null);
  const [isGeneratingSocial, setIsGeneratingSocial] = useState<'instagram' | 'facebook' | null>(null);

  const resetState = () => {
    setTopic('');
    setStylePrompt('');
    setThumbnailPrompt('');
    setAspectRatio('16:9');

    setUserImage(null);
    setIsLoading(false);
    setIsThumbnailLoading(false);
    setError(null);
    setUploadError(null);
    setGeneratedContent(null);
    setInstagramContent(null);
    setFacebookContent(null);
    setRegeneratingSection(null);
    setIsGeneratingSocial(null);
  };

  const handleGenerate = async () => {
    setIsLoading(true);
    setIsThumbnailLoading(true);
    setError(null);
    setGeneratedContent(null);
    setInstagramContent(null);
    setFacebookContent(null);

    try {
      // Step 1: Generate text content first for a fast initial response
      const textContent = await generateTextContent(topic, stylePrompt);
      setGeneratedContent({ ...textContent, thumbnailImage: '' }); // Show text results immediately
      setIsLoading(false); // Stop the main loader

      // Step 2: Generate the thumbnail in the background
      const thumbnailResult = await generateThumbnail(topic, stylePrompt, userImage, thumbnailPrompt, aspectRatio);
      setGeneratedContent(prev => prev ? { ...prev, thumbnailImage: thumbnailResult.thumbnailImage } : null);

    } catch (e: any) {
      setError(`Generation failed: ${e.message}`);
      setIsLoading(false); // Ensure main loader stops on error
    } finally {
      setIsThumbnailLoading(false); // Thumbnail loading is finished (success or fail)
    }
  };


  const handleRegenerate = async (section: keyof GeneratedContent, newPrompt?: string) => {
    if (!generatedContent) return;
    setRegeneratingSection(section);
    setError(null);

    // If regenerating thumbnail, use the dedicated state and a different loading indicator
    if (section === 'thumbnailImage') {
      setIsThumbnailLoading(true);
    }
    
    try {
       const regeneratedData = await regenerateSection(
        section, 
        topic, 
        stylePrompt, 
        userImage, 
        generatedContent,
        section === 'thumbnailImage' ? newPrompt : undefined, // pass new prompt only for thumbnail
        aspectRatio
      );
      
      setGeneratedContent(prev => {
        if (!prev) return null;
        return { ...prev, ...regeneratedData };
      });

    } catch (e: any) {
      setError(`Error regenerating ${section}: ${e.message}`);
    } finally {
      setRegeneratingSection(null);
      if (section === 'thumbnailImage') {
        setIsThumbnailLoading(false);
      }
    }
  };

  const handleGenerateSocial = async (platform: 'instagram' | 'facebook') => {
    if (!generatedContent) return;
    setIsGeneratingSocial(platform);
    setError(null);
    try {
      const socialContent = await generateSocialPost(platform, topic, generatedContent);
      if (platform === 'instagram') {
        setInstagramContent(socialContent);
      } else {
        setFacebookContent(socialContent);
      }
    } catch (e: any) {
      setError(`Error creating content for ${platform}: ${e.message}`);
    } finally {
      setIsGeneratingSocial(null);
    }
  };

  return (
    <ErrorBoundary>
      <div className="bg-animated min-h-screen text-white p-4 sm:p-8 relative">
        <div className="absolute top-0 right-0 p-4">
          <DropdownMenu />
        </div>
        <main className="container mx-auto max-w-7xl">
          <Header onReset={resetState} />
          {error && (
            <div className="my-4 p-4 bg-red-900/50 border border-red-500 rounded-lg text-red-300 text-center animate-fade-in-fast">
              <p className="font-bold">An Error Occurred</p>
              <p className="text-sm mt-1">{error}</p>
              <button onClick={() => setError(null)} className="mt-2 text-xs underline opacity-80 hover:opacity-100">Dismiss</button>
            </div>
          )}

          {!generatedContent && !isLoading && (
            <InputForm 
              topic={topic}
              setTopic={setTopic}
              stylePrompt={stylePrompt}
              setStylePrompt={setStylePrompt}
              thumbnailPrompt={thumbnailPrompt}
              setThumbnailPrompt={setThumbnailPrompt}
              aspectRatio={aspectRatio}
              setAspectRatio={setAspectRatio}
              userImage={userImage}
              setUserImage={setUserImage}
              onGenerate={handleGenerate}
              isLoading={isLoading}
              uploadError={uploadError}
              setUploadError={setUploadError}
            />
          )}

          {isLoading && <Loader />}

          {generatedContent && (
            <ResultDisplay 
              content={generatedContent}
              instagramContent={instagramContent}
              facebookContent={facebookContent}
              onRegenerate={handleRegenerate}
              onGenerateSocial={handleGenerateSocial}
              regeneratingSection={regeneratingSection}
              isGeneratingSocial={isGeneratingSocial}
              isThumbnailLoading={isThumbnailLoading}
            />
          )}
        </main>
        <LiveUserCounter />
         <footer className="text-center text-xs text-gray-600 py-8">
            &copy; {new Date().getFullYear()} Viral AI. All Rights Reserved.
        </footer>
      </div>
    </ErrorBoundary>
  );
}

export default App;

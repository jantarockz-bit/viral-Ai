import React, { useState } from 'react';
import { Header } from './components/Header';
import { InputForm } from './components/InputForm';
import { ResultDisplay } from './components/ResultDisplay';
import { Loader } from './components/Loader';
import { DropdownMenu } from './components/DropdownMenu';
import { LiveUserCounter } from './components/LiveUserCounter';
import ErrorBoundary from './components/ErrorBoundary';

import {
  generateInitialContent,
  regenerateSection,
  generateSocialPost,
} from './services/geminiService';
import type { GeneratedContent, SocialContent } from './types';

function App() {
  const [topic, setTopic] = useState('');
  const [stylePrompt, setStylePrompt] = useState('');
  const [userImage, setUserImage] = useState<string | null>(null);
  
  const [isLoading, setIsLoading] = useState(false);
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
    setUserImage(null);
    setIsLoading(false);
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
    setError(null);
    setGeneratedContent(null);
    setInstagramContent(null);
    setFacebookContent(null);
    try {
      const content = await generateInitialContent(topic, stylePrompt, userImage);
      setGeneratedContent(content);
    } catch (e: any) {
      setError(`जनरेशन विफल रहा: ${e.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegenerate = async (section: keyof GeneratedContent, newPrompt?: string) => {
    if (!generatedContent) return;
    setRegeneratingSection(section);
    setError(null);
    try {
      const currentStylePrompt = section === 'thumbnailImage' && newPrompt ? newPrompt : stylePrompt;
      const regeneratedData = await regenerateSection(section, topic, currentStylePrompt, userImage, generatedContent);
      
      setGeneratedContent(prev => {
        if (!prev) return null; // Safety check
        return { ...prev, ...regeneratedData };
      });

    } catch (e: any) {
      setError(`${section} को फिर से बनाने में त्रुटि: ${e.message}`);
    } finally {
      setRegeneratingSection(null);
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
      setError(`${platform} के लिए कंटेंट बनाने में त्रुटि: ${e.message}`);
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
              <p className="font-bold">एक त्रुटि हुई</p>
              <p className="text-sm mt-1">{error}</p>
              <button onClick={() => setError(null)} className="mt-2 text-xs underline opacity-80 hover:opacity-100">हटाएं</button>
            </div>
          )}

          {!generatedContent && !isLoading && (
            <InputForm 
              topic={topic}
              setTopic={setTopic}
              stylePrompt={stylePrompt}
              setStylePrompt={setStylePrompt}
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
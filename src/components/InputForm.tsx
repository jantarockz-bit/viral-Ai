
import React from 'react';
import { ImageUploader } from './ImageUploader';
import type { AspectRatio } from '../types';

interface InputFormProps {
  topic: string;
  setTopic: (topic: string) => void;
  stylePrompt: string;
  setStylePrompt: (prompt: string) => void;
  thumbnailPrompt: string;
  setThumbnailPrompt: (prompt: string) => void;
  aspectRatio: AspectRatio;
  setAspectRatio: (ratio: AspectRatio) => void;
  userImage: string | null;
  setUserImage: (image: string | null) => void;
  onGenerate: () => void;
  isLoading: boolean;
  uploadError: string | null;
  setUploadError: (error: string | null) => void;
}

export const InputForm: React.FC<InputFormProps> = ({ 
  topic, 
  setTopic, 
  stylePrompt, 
  setStylePrompt, 
  thumbnailPrompt,
  setThumbnailPrompt,
  aspectRatio,
  setAspectRatio,
  userImage,
  setUserImage,
  onGenerate, 
  isLoading,
  uploadError,
  setUploadError
}) => {
  return (
    <div className="max-w-3xl mx-auto">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="md:col-span-2">
          <label htmlFor="topic-input" className="block text-sm font-medium text-gray-400 mb-2 ml-1">Content Topic</label>
          <textarea
            id="topic-input"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="e.g., '10 minute workout for beginners at home'"
            className="w-full h-24 p-4 bg-gray-900 border-2 border-yellow-500/50 rounded-lg text-lg text-gray-200 focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400 transition-all duration-300 placeholder-gray-600 resize-none"
            disabled={isLoading}
          />
        </div>
        
        <div className="md:col-span-2">
          <label htmlFor="thumbnail-prompt-input" className="block text-sm font-medium text-gray-400 mb-2 ml-1">
            Thumbnail Prompt <span className="text-xs text-yellow-400">(Most Important)</span>
          </label>
          <textarea
            id="thumbnail-prompt-input"
            value={thumbnailPrompt}
            onChange={(e) => setThumbnailPrompt(e.target.value)}
            placeholder="Describe the perfect thumbnail. e.g., 'A dynamic shot of a person doing a push-up, glowing energy lines, bold text: 10 MIN FIT'"
            className="w-full h-28 p-4 bg-gray-900 border-2 border-yellow-500/50 rounded-lg text-lg text-gray-200 focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400 transition-all duration-300 placeholder-gray-600 resize-none"
            disabled={isLoading}
          />
        </div>
        
        <div className="md:col-span-1">
           <label htmlFor="aspect-ratio-select" className="block text-sm font-medium text-gray-400 mb-2 ml-1">Thumbnail Size</label>
            <select
              id="aspect-ratio-select"
              value={aspectRatio}
              onChange={(e) => setAspectRatio(e.target.value as AspectRatio)}
              className="w-full p-3 bg-gray-900 border-2 border-yellow-500/50 rounded-lg text-md text-gray-200 focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400 transition-all duration-300"
              disabled={isLoading}
            >
              <option value="16:9">YouTube (16:9)</option>
              <option value="1:1">Instagram Post (1:1)</option>
              <option value="9:16">Instagram Story (9:16)</option>
              <option value="4:5">Instagram Portrait (4:5)</option>
            </select>
        </div>

        <div className="md:col-span-1">
          <label htmlFor="style-prompt-input" className="block text-sm font-medium text-gray-400 mb-2 ml-1">General Style (Optional)</label>
          <input
            id="style-prompt-input"
            type="text"
            value={stylePrompt}
            onChange={(e) => setStylePrompt(e.target.value)}
            placeholder="e.g., 'Minimalist', 'Cartoon', 'Photorealistic'"
            className="w-full p-3 bg-gray-900 border-2 border-yellow-500/50 rounded-lg text-md text-gray-200 focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400 transition-all duration-300 placeholder-gray-600"
            disabled={isLoading}
          />
        </div>
        
        <div className="md:col-span-2">
          <ImageUploader 
            userImage={userImage} 
            setUserImage={setUserImage} 
            isLoading={isLoading} 
            uploadError={uploadError}
            setUploadError={setUploadError}
          />
        </div>
      </div>
      <div className="flex justify-center mt-8">
        <button
          onClick={onGenerate}
          disabled={isLoading || !topic.trim() || !thumbnailPrompt.trim()}
          className="px-8 py-3 bg-yellow-600 text-black font-bold text-lg rounded-md hover:bg-yellow-500 disabled:bg-gray-700 disabled:text-gray-400 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105 shadow-[0_0_15px_rgba(250,204,21,0.5)] hover:shadow-[0_0_25px_rgba(250,204,21,0.8)]"
        >
          {isLoading ? 'Analyzing...' : 'Generate Content'}
        </button>
      </div>
    </div>
  );
};

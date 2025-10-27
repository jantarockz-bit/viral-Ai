import React from 'react';
import { ImageUploader } from './ImageUploader';

interface InputFormProps {
  topic: string;
  setTopic: (topic: string) => void;
  stylePrompt: string;
  setStylePrompt: (prompt: string) => void;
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
          <label htmlFor="topic-input" className="block text-sm font-medium text-gray-400 mb-2 ml-1">वीडियो का विषय</label>
          <textarea
            id="topic-input"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="उदा., 'घर पर शुरुआती लोगों के लिए 10 मिनट का वर्कआउट'"
            className="w-full h-28 p-4 bg-gray-900 border-2 border-yellow-500/50 rounded-lg text-lg text-gray-200 focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400 transition-all duration-300 placeholder-gray-600 resize-none"
            disabled={isLoading}
          />
        </div>
        <div className="md:col-span-2">
          <label htmlFor="style-prompt-input" className="block text-sm font-medium text-gray-400 mb-2 ml-1">रचनात्मक दिशा (वैकल्पिक)</label>
          <input
            id="style-prompt-input"
            type="text"
            value={stylePrompt}
            onChange={(e) => setStylePrompt(e.target.value)}
            placeholder="उदा., 'हिंदी', 'सस्पेंसफुल', 'ऊर्जावान और प्रेरक'"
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
          disabled={isLoading || !topic.trim()}
          className="px-8 py-3 bg-yellow-600 text-black font-bold text-lg rounded-md hover:bg-yellow-500 disabled:bg-gray-700 disabled:text-gray-400 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105 shadow-[0_0_15px_rgba(250,204,21,0.5)] hover:shadow-[0_0_25px_rgba(250,204,21,0.8)]"
        >
          {isLoading ? 'विश्लेषण हो रहा है...' : 'बनाएं'}
        </button>
      </div>
    </div>
  );
};
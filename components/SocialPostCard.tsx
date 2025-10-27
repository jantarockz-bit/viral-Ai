import React, { useState } from 'react';
import { InstagramIcon, FacebookIcon, CopyIcon, RegenerateIcon } from './icons';
import type { SocialContent } from '../types';

interface SocialPostCardProps {
  platform: 'instagram' | 'facebook';
  content: SocialContent | null;
  onGenerate: () => void;
  isLoading: boolean;
}

const copyToClipboard = (text: string) => {
  navigator.clipboard.writeText(text);
};

export const SocialPostCard: React.FC<SocialPostCardProps> = ({ platform, content, onGenerate, isLoading }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (!content) return;
    const textToCopy = `${content.caption}\n\n${(content.hashtags || []).join(' ')}`;
    copyToClipboard(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  
  const platformConfig = {
    instagram: {
      Icon: InstagramIcon,
      name: 'इंस्टाग्राम',
      gradient: 'from-pink-500 via-red-500 to-yellow-500',
    },
    facebook: {
      Icon: FacebookIcon,
      name: 'फेसबुक',
      gradient: 'from-blue-600 to-blue-400',
    },
  };

  const { Icon, name, gradient } = platformConfig[platform];

  return (
    <div className="bg-gray-900/50 border border-yellow-500/20 rounded-lg p-6 shadow-lg shadow-yellow-900/10 flex flex-col justify-between min-h-[300px]">
      <div className="flex justify-between items-start mb-4">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-full bg-gradient-to-tr ${gradient}`}>
            <Icon className="w-6 h-6 text-white" />
          </div>
          <h3 className="text-2xl font-bold text-gray-300 font-orbitron">{name} पोस्ट</h3>
        </div>
        {content && (
           <div className="flex items-center gap-2">
             <button onClick={handleCopy} className="p-2 text-gray-400 hover:text-yellow-300 transition-colors" aria-label="कंटेंट कॉपी करें">
                {copied ? <span className="text-xs text-green-400">कॉपी हुआ!</span> : <CopyIcon className="w-5 h-5" />}
             </button>
             <button onClick={onGenerate} disabled={isLoading} className="p-2 text-gray-400 hover:text-yellow-300 disabled:text-gray-600 disabled:cursor-not-allowed transition-colors" aria-label="कंटेंट फिर से बनाएं">
                <RegenerateIcon className={`w-5 h-5 ${isLoading ? 'animate-spin' : ''}`} />
             </button>
           </div>
        )}
      </div>

      {!content && !isLoading && (
        <div className="flex-grow flex items-center justify-center">
          <button 
            onClick={onGenerate} 
            disabled={isLoading}
            className="px-6 py-2 bg-yellow-600/80 text-black font-semibold rounded-md hover:bg-yellow-500 disabled:bg-gray-700 disabled:text-gray-400 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105"
          >
            {`${name} के लिए बनाएं`}
          </button>
        </div>
      )}
      
      {isLoading && (
         <div className="flex-grow flex items-center justify-center">
            <div className="text-center">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-yellow-400"></div>
              <p className="mt-2 text-sm text-yellow-300">बनाया जा रहा है...</p>
            </div>
         </div>
      )}

      {content && !isLoading && (
        <div className="space-y-4 animate-fade-in-fast">
          <div>
            <h4 className="text-sm font-semibold text-gray-400 mb-1">कैप्शन</h4>
            <p className="text-gray-300 bg-gray-900 p-3 rounded-md whitespace-pre-wrap max-h-28 overflow-y-auto">{content.caption}</p>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-gray-400 mb-2">हैशटैग</h4>
            <div className="flex flex-wrap gap-2 max-h-24 overflow-y-auto">
              {(content.hashtags || []).map((tag, i) => (
                <span key={i} className="text-xs py-1 px-2 bg-gray-800 text-cyan-300 rounded-full">{tag}</span>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
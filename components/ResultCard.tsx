import React, { useState, useMemo } from 'react';
import { CopyIcon, RegenerateIcon, DownloadIcon } from './icons';
import type { TitleWithScore } from '../types';
import { ThumbnailPreview } from './ThumbnailPreview';

type RegenerateFn = (prompt?: string) => void;

interface ResultCardProps {
  title: string;
  content: string | string[] | TitleWithScore[];
  onRegenerate: RegenerateFn;
  isLoading: boolean;
}

const copyToClipboard = (text: string) => {
  navigator.clipboard.writeText(text);
};

const getScoreColor = (score?: string) => {
    if (!score) return 'bg-gray-700 text-gray-300';
    try {
        const numericScore = parseInt(score.split('/')[0], 10);
        if (numericScore >= 90) return 'bg-green-800/60 text-green-300 border border-green-500/50';
        if (numericScore >= 75) return 'bg-yellow-800/60 text-yellow-300 border border-yellow-500/50';
        return 'bg-red-800/60 text-red-300 border border-red-500/50';
    } catch {
        return 'bg-gray-700 text-gray-300';
    }
}

const TitleItem: React.FC<{ item: TitleWithScore; onCopy: (text: string) => void; }> = ({ item, onCopy }) => {
    return (
        <li className="flex items-center justify-between gap-3 p-3 bg-gray-900 rounded-md transition-colors hover:bg-gray-800/50">
            <span className="text-gray-300 flex-grow">{item.title}</span>
            <div className="flex items-center gap-3 flex-shrink-0">
                {item.viralityScore && (
                    <span className={`text-xs font-mono py-1 px-2 rounded whitespace-nowrap ${getScoreColor(item.viralityScore)}`}>
                        {item.viralityScore}
                    </span>
                )}
                <button onClick={() => onCopy(item.title)} className="p-2 text-gray-500 hover:text-yellow-300" aria-label={`Copy title: ${item.title}`}>
                    <CopyIcon className="w-4 h-4" />
                </button>
            </div>
        </li>
    );
};


export const ResultCard: React.FC<ResultCardProps> = ({ title, content, onRegenerate, isLoading }) => {
  const [copied, setCopied] = useState(false);
  const [regenPrompt, setRegenPrompt] = useState('');
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  const isImage = useMemo(() => title === "Generated Thumbnail", [title]);
  const hasContent = useMemo(() => {
    if (Array.isArray(content)) return content.length > 0;
    return !!content;
  }, [content]);

  const handleCopy = (textToCopy: string) => {
    copyToClipboard(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCopyAll = () => {
    let textToCopy = '';
    if (Array.isArray(content)) {
      if (content.length > 0 && typeof content[0] === 'object') {
        textToCopy = (content as TitleWithScore[]).map(t => t.title).join('\n');
      } else {
        // Use space separator for YouTube tags/hashtags
        textToCopy = (content as string[]).join(' ');
      }
    } else if (typeof content === 'string' && !isImage) {
      textToCopy = content;
    }
    if (textToCopy) handleCopy(textToCopy);
  };
  
  const handleDownload = () => {
    if (!isImage || typeof content !== 'string') return;
    const link = document.createElement('a');
    link.href = `data:image/png;base64,${content}`;
    link.download = 'viral-ai-thumbnail.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const renderContent = () => {
    if (isImage) {
      if (isLoading) {
         return (
            <div className="flex flex-col items-center justify-center h-full aspect-video bg-gray-900 rounded-md p-4 text-center">
              <div className="inline-block animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-yellow-400 mb-4"></div>
              <p className="font-semibold text-yellow-300">Generating Epic Thumbnail...</p>
              <p className="text-xs text-gray-400 mt-1">This can take a moment...</p>
            </div>
          )
      }
       if (!hasContent) {
           return (
            <div className="flex flex-col items-center justify-center h-full aspect-video bg-gray-900 rounded-md p-4 text-center">
              <p className="font-semibold text-red-400">Thumbnail Generation Failed</p>
              <p className="text-xs text-gray-400 mt-1 mb-3">The model may have safety concerns. Try refining your prompt.</p>
              <button onClick={() => onRegenerate(regenPrompt)} className="px-3 py-1 text-xs font-semibold rounded-md bg-yellow-600 text-black hover:bg-yellow-500">
                Try Again
              </button>
            </div>
          )
       }
      return (
        <div className="cursor-pointer group relative aspect-video" onDoubleClick={() => setIsPreviewOpen(true)}>
          <img 
            src={`data:image/png;base64,${content}`} 
            alt="Generated thumbnail" 
            className="w-full h-full object-cover rounded-md" 
          />
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-md">
            <p className="text-white text-lg font-bold">Double-click to view fullscreen</p>
          </div>
        </div>
      );
    }
    if (typeof content === 'string') {
      return <p className="text-gray-300 whitespace-pre-wrap">{content}</p>;
    }
    
    if (Array.isArray(content)) {
      if (content.length > 0 && typeof content[0] === 'object' && content[0] && 'title' in content[0]) {
        return (
          <ul className="space-y-2">
            {(content as TitleWithScore[]).filter(Boolean).map((item, index) => (
              <TitleItem key={index} item={item} onCopy={handleCopy} />
            ))}
          </ul>
        );
      }
      return (
        <div className="flex flex-wrap gap-2">
          {(content as string[] || []).map((item, index) => (
            <span key={index} className="py-1 px-3 bg-gray-800 text-gray-300 rounded-full text-sm">
              {item}
            </span>
          ))}
        </div>
      );
    }
    return null;
  };
  
  return (
    <div className="bg-gray-900/50 border border-yellow-500/20 rounded-lg p-4 sm:p-6 shadow-lg shadow-yellow-900/10 relative h-full flex flex-col">
      <div className="flex justify-between items-start mb-4">
        <h3 className="text-xl font-bold text-yellow-400 font-orbitron">{title}</h3>
        <div className="flex items-center gap-2">
          {isImage && hasContent && !isLoading && (
            <button onClick={handleDownload} className="p-2 text-gray-400 hover:text-yellow-300 transition-colors" aria-label="Download Image">
              <DownloadIcon className="w-5 h-5" />
            </button>
          )}
          {!isImage && hasContent && (
              <button onClick={handleCopyAll} className="p-2 text-gray-400 hover:text-yellow-300 transition-colors" aria-label="Copy All">
                  {copied ? <span className="text-xs text-green-400">Copied!</span> : <CopyIcon className="w-5 h-5" />}
              </button>
          )}
          {!isImage && (
             <button onClick={() => onRegenerate()} disabled={isLoading} className="p-2 text-gray-400 hover:text-yellow-300 disabled:text-gray-600 disabled:cursor-not-allowed transition-colors" aria-label="Regenerate Content">
                <RegenerateIcon className={`w-5 h-5 ${isLoading ? 'animate-spin' : ''}`} />
             </button>
          )}
        </div>
      </div>
      <div className="flex-grow">
          {renderContent()}
      </div>
      {isImage && (
        <div className="mt-4 flex flex-col sm:flex-row gap-2 animate-fade-in-fast">
            <input 
                type="text"
                value={regenPrompt}
                onChange={(e) => setRegenPrompt(e.target.value)}
                placeholder="Add a prompt to refine... (e.g., make the background blue)"
                className="w-full p-2 bg-gray-800 border border-yellow-500/50 rounded-md text-sm text-gray-200 focus:outline-none focus:ring-1 focus:ring-yellow-400 placeholder-gray-500"
                disabled={isLoading}
            />
            <button onClick={() => onRegenerate(regenPrompt)} disabled={isLoading} className="px-4 py-2 text-sm font-semibold rounded-md bg-yellow-600 text-black hover:bg-yellow-500 disabled:bg-gray-700 disabled:cursor-not-allowed whitespace-nowrap">
                {isLoading ? '...' : 'Regenerate'}
            </button>
        </div>
      )}
      {isPreviewOpen && isImage && hasContent && (
          <ThumbnailPreview src={`data:image/png;base64,${content as string}`} onClose={() => setIsPreviewOpen(false)} />
      )}
    </div>
  );
};
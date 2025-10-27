import React from 'react';
import { CloseIcon } from './icons';

interface ThumbnailPreviewProps {
  src: string;
  onClose: () => void;
}

export const ThumbnailPreview: React.FC<ThumbnailPreviewProps> = ({ src, onClose }) => {
  return (
    <div 
      className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in-fast"
      onDoubleClick={onClose}
    >
      <button 
        onClick={onClose}
        className="absolute top-6 right-6 w-12 h-12 flex items-center justify-center bg-black/50 rounded-full text-white/70 hover:text-white hover:bg-black/75 transition-all duration-300 z-10"
        aria-label="Close preview"
      >
        <CloseIcon className="w-8 h-8" />
      </button>
      <div 
        className="relative w-full max-w-[90vw] aspect-video bg-black"
        onClick={(e) => e.stopPropagation()}
        onDoubleClick={onClose}
      >
        <img src={src} alt="Full screen thumbnail preview" className="w-full h-full object-cover rounded-lg" />
      </div>
    </div>
  );
};
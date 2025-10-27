import React from 'react';
import { HackerLogoIcon, BackIcon } from './icons';

interface HeaderProps {
  onReset: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onReset }) => {
  return (
    <header className="text-center mb-10 relative">
      <button 
        onClick={onReset} 
        className="absolute left-0 top-1/2 -translate-y-1/2 p-2 text-gray-500 hover:text-yellow-400 transition-colors"
        aria-label="Go back to home"
      >
        <BackIcon className="w-8 h-8" />
      </button>
      <button onClick={onReset} className="inline-flex flex-col items-center justify-center gap-4 group focus:outline-none">
        <div className="inline-flex items-center justify-center gap-4">
            <HackerLogoIcon className="w-12 h-12 text-yellow-400 group-hover:animate-pulse" />
            <h1 className="text-5xl md:text-7xl font-bold text-yellow-400 font-orbitron tracking-widest group-hover:animate-glow">
              VIRAL AI
            </h1>
        </div>
        <div className="mt-4 inline-block">
            <p className="animate-subtitle-box text-sm md:text-lg font-bold text-black py-2 px-4 rounded-md tracking-wider shadow-lg">
                Your Co-Pilot for YouTube Success
            </p>
        </div>
      </button>
    </header>
  );
};
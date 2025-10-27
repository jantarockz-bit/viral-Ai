import React, { useState, useEffect } from 'react';

const loadingMessages = [
  "Initiating deep neural scan...",
  "Analyzing YouTube algorithm vectors...",
  "Querying Google Trends matrix...",
  "Compiling virality predictions...",
  "Crafting high-impact metadata...",
  "Finalizing content strategy...",
];

export const Loader: React.FC = () => {
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setMessageIndex((prevIndex) => (prevIndex + 1) % loadingMessages.length);
    }, 1500);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="mt-12 text-center">
      <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-yellow-400"></div>
      <p className="mt-4 text-lg text-yellow-300 tracking-wider">
        {loadingMessages[messageIndex]}
      </p>
    </div>
  );
};
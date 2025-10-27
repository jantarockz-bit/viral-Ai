import React, { useState, useEffect } from 'react';

export const LiveUserCounter: React.FC = () => {
  const [userCount, setUserCount] = useState(Math.floor(Math.random() * (5000 - 1000 + 1) + 1000));

  useEffect(() => {
    const interval = setInterval(() => {
      setUserCount(prevCount => {
        // Fluctuate between -150 and +150 to make it feel more dynamic
        const change = Math.floor(Math.random() * 301) - 150; 
        let newCount = prevCount + change;

        // Keep the count within the desired 100 to 10,000 range
        if (newCount > 10000) newCount = 10000;
        if (newCount < 100) newCount = 100 + Math.floor(Math.random() * 200);

        return newCount;
      });
    }, 2500); // Update every 2.5 seconds

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="fixed bottom-4 left-4 z-20">
      <div className="flex items-center gap-3 bg-black/60 backdrop-blur-sm border border-yellow-500/30 rounded-full px-4 py-2 text-sm text-gray-300 shadow-lg shadow-yellow-500/10">
        <span className="relative flex h-3 w-3">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-yellow-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-3 w-3 bg-yellow-500"></span>
        </span>
        <span className="font-bold">{userCount.toLocaleString()}</span>
        <span>उपयोगकर्ता लाइव हैं</span>
      </div>
    </div>
  );
};
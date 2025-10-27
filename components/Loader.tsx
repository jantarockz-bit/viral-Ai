import React, { useState, useEffect } from 'react';

const loadingMessages = [
  "डीप न्यूरल स्कैन शुरू हो रहा है...",
  "यूट्यूब एल्गोरिथम वैक्टर का विश्लेषण हो रहा है...",
  "गूगल ट्रेंड मैट्रिक्स से जानकारी ली जा रही है...",
  "वायरल होने की भविष्यवाणियों का संकलन हो रहा है...",
  "उच्च-प्रभाव वाला मेटाडेटा बनाया जा रहा है...",
  "कंटेंट रणनीति को अंतिम रूप दिया जा रहा है...",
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
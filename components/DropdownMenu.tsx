import React, { useState, useEffect, useRef } from 'react';
import { EllipsisVerticalIcon } from './icons';

export const DropdownMenu: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleItemClick = (action: string) => {
    alert(`${action} सुविधा जल्द ही आ रही है!`);
    setIsOpen(false);
  };

  return (
    <div className="absolute top-4 right-4 z-10" ref={menuRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="p-2 rounded-full text-gray-400 hover:bg-gray-800/50 hover:text-yellow-300 transition-colors"
        aria-label="विकल्प मेनू"
      >
        <EllipsisVerticalIcon className="w-6 h-6" />
      </button>
      {isOpen && (
        <div className="absolute right-0 mt-2 w-56 origin-top-right bg-gray-900/80 backdrop-blur-sm border border-yellow-500/30 rounded-md shadow-lg shadow-yellow-500/20 ring-1 ring-black ring-opacity-5 focus:outline-none">
          <div className="py-1" role="menu" aria-orientation="vertical" aria-labelledby="options-menu">
            <a
              href="#"
              onClick={(e) => {
                e.preventDefault();
                handleItemClick('मोबाइल OTP से लॉगिन');
              }}
              className="block px-4 py-2 text-sm text-gray-300 hover:bg-gray-800/70 hover:text-yellow-300"
              role="menuitem"
            >
              मोबाइल OTP से लॉगिन करें
            </a>
            <a
              href="#"
              onClick={(e) => {
                e.preventDefault();
                handleItemClick('हमारे बारे में');
              }}
              className="block px-4 py-2 text-sm text-gray-300 hover:bg-gray-800/70 hover:text-yellow-300"
              role="menuitem"
            >
              हमारे बारे में
            </a>
            <a
              href="#"
              onClick={(e) => {
                e.preventDefault();
                handleItemClick('संपर्क करें');
              }}
              className="block px-4 py-2 text-sm text-gray-300 hover:bg-gray-800/70 hover:text-yellow-300"
              role="menuitem"
            >
              संपर्क करें
            </a>
          </div>
        </div>
      )}
    </div>
  );
};
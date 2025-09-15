/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React from 'react';
import { CameraIcon, RotateCcwIcon } from './icons';

interface HeaderProps {
    onStartOver: () => void;
    showStartOver: boolean;
}

const Header: React.FC<HeaderProps> = ({ onStartOver, showStartOver }) => {
  return (
    <header className="w-full py-4 px-4 md:px-8 sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-gray-200/60">
      <div className="container mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
              <CameraIcon className="w-6 h-6 text-gray-700" />
              <h1 className="text-2xl font-serif tracking-wider text-gray-800">
                AI Ad Photos
              </h1>
          </div>
          {showStartOver && (
            <button 
                onClick={onStartOver}
                className="flex items-center justify-center text-center bg-white/60 border border-gray-300/80 text-gray-700 font-semibold py-2 px-4 rounded-full transition-all duration-200 ease-in-out hover:bg-white hover:border-gray-400 active:scale-95 text-sm backdrop-blur-sm"
            >
                <RotateCcwIcon className="w-4 h-4 mr-2" />
                Start Over
            </button>
          )}
      </div>
    </header>
  );
};

export default Header;
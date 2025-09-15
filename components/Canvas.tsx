/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React from 'react';
import { DownloadIcon, MaximizeIcon, MinimizeIcon, InstagramIcon } from './icons';
import Spinner from './Spinner';
import { AnimatePresence, motion } from 'framer-motion';

interface CanvasProps {
  displayImageUrl: string | null;
  isLoading: boolean;
  loadingMessage: string;
  aspectRatio: string;
  setAspectRatio: (ratio: string) => void;
}

const ASPECT_RATIOS = [
    { key: '1:1', label: 'Square', icon: <MaximizeIcon className="w-4 h-4" />, containerClass: 'aspect-square', imageClass: 'object-cover' },
    { key: '4:5', label: 'Portrait', icon: <MaximizeIcon className="w-4 h-4 rotate-90" />, containerClass: 'aspect-[4/5]', imageClass: 'object-cover' },
    { key: '9:16', label: 'Story', icon: <InstagramIcon className="w-4 h-4" />, containerClass: 'aspect-[9/16]', imageClass: 'object-cover' },
    { key: 'original', label: 'Original', icon: <MinimizeIcon className="w-4 h-4" />, containerClass: '', imageClass: 'object-contain' },
];

const Canvas: React.FC<CanvasProps> = ({ displayImageUrl, isLoading, loadingMessage, aspectRatio, setAspectRatio }) => {
    
  const selectedRatio = ASPECT_RATIOS.find(r => r.key === aspectRatio) || ASPECT_RATIOS[3];

  const handleDownload = () => {
    if (!displayImageUrl) return;
    const link = document.createElement('a');
    link.href = displayImageUrl;
    link.download = `ad-photo-${new Date().getTime()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  
  return (
    <div className="w-full h-full flex flex-col items-center justify-center p-4 bg-white rounded-xl shadow-sm border border-gray-200/80">
        <div className="w-full flex justify-center items-center mb-4 space-x-2 flex-wrap gap-2">
            {ASPECT_RATIOS.map(ratio => (
                <button
                    key={ratio.key}
                    onClick={() => setAspectRatio(ratio.key)}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${aspectRatio === ratio.key ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                    title={ratio.label}
                >
                    {ratio.icon}
                    <span className="hidden sm:inline">{ratio.label}</span>
                </button>
            ))}
             <button 
                onClick={handleDownload}
                disabled={!displayImageUrl || isLoading}
                className="flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium transition-colors bg-blue-600 text-white hover:bg-blue-700 disabled:bg-gray-300"
                title="Download Image"
            >
                <DownloadIcon className="w-4 h-4" />
                <span className="hidden sm:inline">Download</span>
            </button>
        </div>

      <div className={`relative w-full bg-gray-100 rounded-lg overflow-hidden ${selectedRatio.containerClass}`}>
        {displayImageUrl ? (
          <img
            key={displayImageUrl}
            src={displayImageUrl}
            alt="Generated ad photo"
            className={`w-full h-full transition-opacity duration-500 animate-fade-in ${selectedRatio.imageClass}`}
          />
        ) : (
            <div className="w-full h-96 flex flex-col items-center justify-center">
              <Spinner />
              <p className="text-md font-serif text-gray-600 mt-4">Loading Image...</p>
            </div>
        )}
        
        <AnimatePresence>
          {isLoading && (
              <motion.div
                  className="absolute inset-0 bg-white/80 backdrop-blur-md flex flex-col items-center justify-center z-20 rounded-lg"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
              >
                  <Spinner />
                  {loadingMessage && (
                      <p className="text-lg font-serif text-gray-700 mt-4 text-center px-4">{loadingMessage}</p>
                  )}
              </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default Canvas;
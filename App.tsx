/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import UploadScreen from './components/StartScreen';
import Canvas from './components/Canvas';
import StylePanel from './components/WardrobeModal';
import AdCopyPanel from './components/OutfitStack';
import Footer from './components/Footer';
import Header from './components/Header';
import { getFriendlyErrorMessage } from './lib/utils';
import { applyStyleToImage, generateAdCopy } from './services/geminiService';
import { AdCopy, StylePreset } from './types';


const stylePresets: StylePreset[] = [
  {
    id: 'minimalist',
    name: 'Minimalist',
    thumbnailUrl: 'https://storage.googleapis.com/gemini-95-icons/ad-gen/minimalist.webp',
    prompt: 'Place the product on a clean, minimalist studio background with soft, diffused lighting. The color palette should be neutral (whites, grays, beige). Create a sense of elegance and simplicity. The product should be the sole focus.',
    gradient: 'from-gray-100 to-gray-300'
  },
  {
    id: 'luxe',
    name: 'Luxe',
    thumbnailUrl: 'https://storage.googleapis.com/gemini-95-icons/ad-gen/luxe.webp',
    prompt: 'Present the product in a luxurious and opulent setting. Think marble surfaces, silk fabrics, and moody, dramatic lighting with deep shadows and golden highlights. The scene should feel expensive and aspirational.',
    gradient: 'from-gray-700 to-black'
  },
  {
    id: 'outdoor',
    name: 'Outdoor',
    thumbnailUrl: 'https://storage.googleapis.com/gemini-95-icons/ad-gen/outdoor.webp',
    prompt: 'Place the product in a natural, outdoor setting that complements it. For example, a skincare product might be on a mossy rock near a stream, or a rugged watch on a sun-drenched piece of driftwood. Use warm, natural sunlight.',
    gradient: 'from-emerald-200 to-green-500'
  },
  {
    id: 'vibrant',
    name: 'Vibrant',
    thumbnailUrl: 'https://storage.googleapis.com/gemini-95-icons/ad-gen/vibrant.webp',
    prompt: 'Create a vibrant and energetic scene using bold, complementary color-blocking for the background. The lighting should be bright and crisp, making the product pop. The overall mood should be playful and modern.',
    gradient: 'from-pink-400 via-purple-500 to-indigo-500'
  },
  {
    id: 'neon',
    name: 'Neon Glow',
    thumbnailUrl: 'https://storage.googleapis.com/gemini-95-icons/ad-gen/neon.webp',
    prompt: 'Place the product against a dark, moody background (like wet asphalt or dark concrete). Illuminate it with vibrant neon lights (pinks, blues, purples) that create reflections on the product\'s surface. The vibe should be futuristic and edgy.',
    gradient: 'from-fuchsia-600 to-blue-700'
  },
  {
    id: 'surreal',
    name: 'Surreal',
    thumbnailUrl: 'https://storage.googleapis.com/gemini-95-icons/ad-gen/surreal.webp',
    prompt: 'Create a dreamlike, surreal environment for the product. Think floating objects, impossible architecture, or unusual textures. The lighting should be soft and ethereal. The scene should be artistic and memorable.',
    gradient: 'from-sky-300 to-violet-400'
  }
];

const App: React.FC = () => {
  const [originalImageUrl, setOriginalImageUrl] = useState<string | null>(null);
  const [generatedImageUrl, setGeneratedImageUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [aspectRatio, setAspectRatio] = useState('1:1');
  const [adCopy, setAdCopy] = useState<AdCopy | null>(null);
  const [isGeneratingCopy, setIsGeneratingCopy] = useState(false);

  const displayImageUrl = useMemo(() => generatedImageUrl || originalImageUrl, [generatedImageUrl, originalImageUrl]);

  const handleImageFinalized = (url: string) => {
    setOriginalImageUrl(url);
    setGeneratedImageUrl(null);
    setAdCopy(null);
    setError(null);
  };

  const handleStartOver = () => {
    setOriginalImageUrl(null);
    setGeneratedImageUrl(null);
    setIsLoading(false);
    setLoadingMessage('');
    setError(null);
    setAdCopy(null);
  };

  const handleStyleSelect = async (style: StylePreset) => {
    if (!originalImageUrl || isLoading) return;
    
    setError(null);
    setIsLoading(true);
    setLoadingMessage(`Applying ${style.name} style...`);
    setGeneratedImageUrl(null);

    try {
      const newImageUrl = await applyStyleToImage(originalImageUrl, style.prompt);
      setGeneratedImageUrl(newImageUrl);
    } catch (err) {
      setError(getFriendlyErrorMessage(err, 'Failed to apply style'));
    } finally {
      setIsLoading(false);
      setLoadingMessage('');
    }
  };

  const handleGenerateCopy = async (brandName: string, domainName: string) => {
    if (!displayImageUrl || isGeneratingCopy) return;

    setError(null);
    setAdCopy(null);
    setIsGeneratingCopy(true);
    try {
        const result = await generateAdCopy(displayImageUrl, brandName, domainName);
        setAdCopy(result);
    } catch (err) {
        setError(getFriendlyErrorMessage(err, 'Failed to generate ad copy'));
    } finally {
        setIsGeneratingCopy(false);
    }
  };

  const viewVariants = {
    initial: { opacity: 0, y: 15 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -15 },
  };

  return (
    <div className="font-sans bg-gray-50 min-h-screen">
      <Header onStartOver={handleStartOver} showStartOver={!!originalImageUrl} />
      <main className="pt-8 pb-24">
        <AnimatePresence mode="wait">
          {!originalImageUrl ? (
            <motion.div
              key="upload-screen"
              className="min-h-[calc(100vh-150px)] flex items-center justify-center p-4"
              variants={viewVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{ duration: 0.5, ease: 'easeInOut' }}
            >
              <UploadScreen onImageFinalized={handleImageFinalized} isLoading={isLoading} setIsLoading={setIsLoading}/>
            </motion.div>
          ) : (
            <motion.div
              key="main-app"
              className="container mx-auto px-4 grid grid-cols-1 lg:grid-cols-3 gap-8"
              variants={viewVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{ duration: 0.5, ease: 'easeInOut' }}
            >
              <div className="lg:col-span-2">
                <Canvas 
                  displayImageUrl={displayImageUrl}
                  isLoading={isLoading}
                  loadingMessage={loadingMessage}
                  aspectRatio={aspectRatio}
                  setAspectRatio={setAspectRatio}
                />
              </div>

              <div className="lg:col-span-1 flex flex-col gap-8">
                {error && (
                  <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded-md" role="alert">
                    <p className="font-bold">Error</p>
                    <p>{error}</p>
                  </div>
                )}
                <StylePanel
                  presets={stylePresets}
                  onSelect={handleStyleSelect}
                  isLoading={isLoading}
                />
                <AdCopyPanel
                  onGenerate={handleGenerateCopy}
                  adCopy={adCopy}
                  isLoading={isGeneratingCopy}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
      <Footer />
    </div>
  );
};

export default App;
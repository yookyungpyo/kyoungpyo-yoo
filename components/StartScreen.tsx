/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { CameraIcon } from './icons';
import Spinner from './Spinner';
import { getFriendlyErrorMessage } from '../lib/utils';

interface UploadScreenProps {
  onImageFinalized: (imageUrl: string) => void;
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
}

const UploadScreen: React.FC<UploadScreenProps> = ({ onImageFinalized, isLoading, setIsLoading }) => {
  const [error, setError] = useState<string | null>(null);

  const handleFileSelect = useCallback(async (file: File) => {
    if (!file.type.startsWith('image/')) {
        setError('Please select an image file.');
        return;
    }
    setError(null);
    setIsLoading(true);

    const reader = new FileReader();
    reader.onload = async (e) => {
        const dataUrl = e.target?.result as string;
        onImageFinalized(dataUrl);
        setIsLoading(false);
    };
    reader.onerror = () => {
        setError(getFriendlyErrorMessage('File reader error', 'Could not read the selected file.'));
        setIsLoading(false);
    }
    reader.readAsDataURL(file);
  }, [onImageFinalized, setIsLoading]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFileSelect(e.target.files[0]);
    }
  };
  
  const handleDrop = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  return (
    <motion.div
        key="uploader"
        className="w-full max-w-4xl mx-auto flex flex-col items-center justify-center gap-8"
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -15 }}
        transition={{ duration: 0.5, ease: "easeInOut" }}
    >
        <div className="text-center">
            <h1 className="text-5xl md:text-6xl font-serif font-bold text-gray-900 leading-tight">
                AI Ad Photo Generator
            </h1>
            <p className="mt-4 text-lg text-gray-600 max-w-2xl">
                Upload a product photo and watch our AI transform it into stunning, campaign-ready advertisements in seconds.
            </p>
        </div>
        <div className="w-full max-w-lg">
            <label 
                htmlFor="image-upload-start" 
                className="relative block w-full h-64 rounded-xl border-2 border-dashed border-gray-300 p-8 text-center hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 transition-colors cursor-pointer"
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                aria-label="Image uploader"
            >
                {isLoading ? (
                    <div className="flex flex-col items-center justify-center h-full">
                        <Spinner />
                        <span className="mt-2 text-sm font-medium text-gray-600">Processing...</span>
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center h-full">
                        <CameraIcon className="mx-auto h-12 w-12 text-gray-400" />
                        <span className="mt-2 block text-sm font-medium text-gray-900">
                            Drag and drop a photo or click to upload
                        </span>
                        <span className="mt-1 block text-xs text-gray-500">
                            PNG, JPG, WEBP up to 10MB
                        </span>
                    </div>
                )}
            </label>
            <input id="image-upload-start" type="file" className="hidden" accept="image/png, image/jpeg, image/webp" onChange={handleFileChange} disabled={isLoading}/>
            {error && <p className="text-red-500 text-sm mt-2 text-center">{error}</p>}
        </div>
    </motion.div>
  );
};

export default UploadScreen;
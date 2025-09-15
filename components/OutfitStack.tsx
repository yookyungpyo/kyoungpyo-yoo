/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState } from 'react';
import { AdCopy } from '../types';
import { SparklesIcon } from './icons';
import Spinner from './Spinner';

interface AdCopyPanelProps {
  onGenerate: (brandName: string, domainName: string) => void;
  adCopy: AdCopy | null;
  isLoading: boolean;
}

const AdCopyPanel: React.FC<AdCopyPanelProps> = ({ onGenerate, adCopy, isLoading }) => {
  const [brandName, setBrandName] = useState('');
  const [domainName, setDomainName] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (brandName && domainName) {
      onGenerate(brandName, domainName);
    }
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200/80">
      <h2 className="text-xl font-serif tracking-wider text-gray-800 mb-4">Generate Ad Copy</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="brandName" className="block text-sm font-medium text-gray-700">Brand Name</label>
          <input
            type="text"
            id="brandName"
            value={brandName}
            onChange={(e) => setBrandName(e.target.value)}
            placeholder="e.g., Aura"
            className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-gray-500 focus:border-gray-500 sm:text-sm"
            required
            aria-required="true"
          />
        </div>
        <div>
          <label htmlFor="domainName" className="block text-sm font-medium text-gray-700">Website / Domain</label>
          <input
            type="text"
            id="domainName"
            value={domainName}
            onChange={(e) => setDomainName(e.target.value)}
            placeholder="e.g., aurabeauty.com"
            className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-gray-500 focus:border-gray-500 sm:text-sm"
            required
            aria-required="true"
          />
        </div>
        <button
          type="submit"
          disabled={isLoading || !brandName || !domainName}
          className="w-full flex items-center justify-center text-center bg-gray-900 text-white font-semibold py-3 px-4 rounded-lg transition-colors duration-200 ease-in-out hover:bg-gray-700 active:scale-95 text-base disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          {isLoading ? (
            <><Spinner /> <span className="ml-2">Generating...</span></>
          ) : (
            <><SparklesIcon className="w-5 h-5 mr-2" /> Generate Copy</>
          )}
        </button>
      </form>

      {adCopy && (
        <div className="mt-6 pt-4 border-t border-gray-200 animate-fade-in">
          <h3 className="font-bold text-gray-800">Headline:</h3>
          <p className="mt-1 p-3 bg-gray-100 rounded-md text-gray-700">{adCopy.headline}</p>
          <h3 className="font-bold text-gray-800 mt-3">Body:</h3>
          <p className="mt-1 p-3 bg-gray-100 rounded-md text-gray-700">{adCopy.body}</p>
          <h3 className="font-bold text-gray-800 mt-3">Call to Action:</h3>
          <div className="mt-1 text-center">
            <button className="bg-blue-600 text-white font-bold py-2 px-6 rounded-md hover:bg-blue-700 transition-colors">
                {adCopy.cta}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdCopyPanel;
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React from 'react';
import { StylePreset } from '../types';
import { SparklesIcon } from './icons';

interface StylePanelProps {
  presets: StylePreset[];
  onSelect: (preset: StylePreset) => void;
  isLoading: boolean;
}

const StylePanel: React.FC<StylePanelProps> = ({ presets, onSelect, isLoading }) => {
  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200/80">
      <h2 className="text-xl font-serif tracking-wider text-gray-800 mb-4">Choose a Style</h2>
      <div className="grid grid-cols-2 gap-x-3 gap-y-5">
        {presets.map((preset) => (
          <div key={preset.id}>
            <h3 className="text-base font-serif text-gray-900 mb-2">{preset.name}</h3>
            <button
              onClick={() => onSelect(preset)}
              disabled={isLoading}
              className="relative w-full aspect-square border border-gray-200 rounded-lg overflow-hidden transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-800 group disabled:opacity-60 disabled:cursor-not-allowed"
              aria-label={`Select style: ${preset.name}`}
            >
              <div className={`w-full h-full bg-gradient-to-br ${preset.gradient} flex items-center justify-center transition-transform group-hover:scale-105`}>
                  <SparklesIcon className="w-8 h-8 text-white/50" />
              </div>
              <div className="absolute inset-0 bg-black/10 group-hover:bg-black/20 transition-colors"></div>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default StylePanel;
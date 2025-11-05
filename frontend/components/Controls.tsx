import React from 'react';
import type { Mode, Style } from '../types';
import Pill from './Pill';
import { SparklesIcon, XMarkIcon } from './icons';

interface ControlsProps {
  selectedItems: string[];
  setSelectedItems: React.Dispatch<React.SetStateAction<string[]>>;
  mode: Mode;
  setMode: (mode: Mode) => void;
  style: Style;
  setStyle: (style: Style) => void;
  onGenerate: () => void;
  isLoading: boolean;
}

const Controls: React.FC<ControlsProps> = ({
  selectedItems,
  setSelectedItems,
  mode,
  setMode,
  style,
  setStyle,
  onGenerate,
  isLoading,
}) => {
  const minSelection = mode === 'triples' ? 3 : mode === 'pairs' ? 2 : 1;
  const canGenerate = selectedItems.length >= minSelection;

  return (
    <div className="space-y-6">
      <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900 mb-3">Selected Ideas</h2>
        <div className="p-4 min-h-[120px] bg-slate-50 rounded-md border border-slate-200/80">
          {selectedItems.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {selectedItems.map(item => (
                <Pill key={item} text={item} onRemove={() => setSelectedItems(p => p.filter(i => i !== item))} canRemove />
              ))}
            </div>
          ) : (
            <p className="text-slate-500 text-sm">Select items from the lists on the left to begin.</p>
          )}
        </div>
      </div>

      <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm">
        <div className="space-y-4">
          <div>
            <label className="text-base font-semibold text-slate-900">Combination Mode</label>
            <fieldset className="mt-2">
              <div className="grid grid-cols-3 gap-3">
                {(['single', 'pairs', 'triples'] as Mode[]).map(m => (
                  <div key={m}>
                    <input
                      type="radio"
                      name="mode"
                      value={m}
                      id={m}
                      className="sr-only"
                      checked={mode === m}
                      onChange={() => setMode(m)}
                    />
                    <label
                      htmlFor={m}
                      className={`block w-full text-center text-sm font-medium p-2 rounded-md cursor-pointer transition-colors ${
                        mode === m ? 'bg-indigo-600 text-white shadow' : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-300'
                      }`}
                    >
                      {m.charAt(0).toUpperCase() + m.slice(1)}
                    </label>
                  </div>
                ))}
              </div>
            </fieldset>
          </div>

          <div>
            <label className="text-base font-semibold text-slate-900">Invention Style</label>
            <fieldset className="mt-2">
              <div className="grid grid-cols-2 gap-3">
                {(['hardware', 'software', 'social', 'hybrid'] as Style[]).map(s => (
                  <div key={s}>
                    <input
                      type="radio"
                      name="style"
                      value={s}
                      id={s}
                      className="sr-only"
                      checked={style === s}
                      onChange={() => setStyle(s)}
                    />
                    <label
                      htmlFor={s}
                      className={`block w-full text-center text-sm font-medium p-2 rounded-md cursor-pointer transition-colors ${
                        style === s ? 'bg-indigo-600 text-white shadow' : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-300'
                      }`}
                    >
                      {s.charAt(0).toUpperCase() + s.slice(1)}
                    </label>
                  </div>
                ))}
              </div>
            </fieldset>
          </div>
        </div>
      </div>
      
      <button
        onClick={onGenerate}
        disabled={isLoading || !canGenerate}
        className="w-full flex items-center justify-center gap-2 bg-indigo-600 text-white font-semibold py-3 px-4 rounded-lg shadow-md hover:bg-indigo-700 disabled:bg-indigo-300 disabled:cursor-not-allowed transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
      >
        {isLoading ? (
          <>
            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Generating...
          </>
        ) : (
          <>
            <SparklesIcon className="h-5 w-5" />
            Generate Idea
          </>
        )}
      </button>
      {!isLoading && !canGenerate && (
         <p className="text-center text-sm text-amber-700 bg-amber-100 p-2 rounded-md">
           Select at least {minSelection} item{minSelection > 1 ? 's' : ''} for "{mode}" mode.
         </p>
      )}

    </div>
  );
};

export default Controls;

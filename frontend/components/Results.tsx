import React from 'react';
import type { Invention, GenerationResult } from '../types';
import ExportButtons from './ExportButtons';
import { BookmarkIcon } from './icons';

interface ResultsProps {
  result: GenerationResult | null;
  savedInventions: Invention[];
  onSave: (invention: Invention) => void;
  isLoading: boolean;
  error: string | null;
}

const InventionCard: React.FC<{ invention: Invention; onSave: (invention: Invention) => void; isBatch?: boolean }> = ({ invention, onSave, isBatch = false }) => {
  const [idea, ...namesPart] = (invention.text || '').split('Names:');
  const names = namesPart.join('Names:').trim().split(/, |\n- /).map(n => n.replace(/^- /, '')).filter(Boolean);
  
  const combination = invention.combination ? invention.combination.join(' + ') : 'Current Selection';
  
  return (
    <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm relative">
        {invention.fallback && (
          <span className="absolute top-2 right-2 text-xs font-semibold bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full">
            Fallback
          </span>
        )}
        {isBatch && <p className="text-sm font-semibold text-indigo-600 mb-2">{combination}</p>}
        <div className="prose prose-slate prose-sm max-w-none">
          <p>{idea.replace('Invention Idea:', '').trim()}</p>
          {names.length > 0 && (
            <ul className="not-prose list-none p-0 my-2 flex flex-wrap gap-2">
              {names.map((name, i) => (
                <li key={i} className="bg-indigo-100 text-indigo-800 text-xs font-medium px-2.5 py-1 rounded-full">{name}</li>
              ))}
            </ul>
          )}
        </div>
      <button
        onClick={() => onSave(invention)}
        className="mt-4 flex items-center gap-2 text-sm text-indigo-600 font-semibold hover:text-indigo-800 transition-colors"
      >
        <BookmarkIcon className="h-4 w-4" />
        Save Invention
      </button>
    </div>
  );
};


const Results: React.FC<ResultsProps> = ({ result, savedInventions, onSave, isLoading, error }) => {
    
    const singleResult = result && !Array.isArray(result) ? result : null;
    const batchResult = result && Array.isArray(result) ? result : [];

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-lg font-semibold text-slate-900 mb-3">Generated Idea</h2>
                <div className="space-y-4">
                    {isLoading && (
                        <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm animate-pulse">
                            <div className="h-4 bg-slate-200 rounded w-3/4 mb-4"></div>
                            <div className="h-3 bg-slate-200 rounded w-full mb-2"></div>
                            <div className="h-3 bg-slate-200 rounded w-full mb-2"></div>
                            <div className="h-3 bg-slate-200 rounded w-5/6 mb-4"></div>
                            <div className="flex gap-2">
                                <div className="h-6 w-20 bg-slate-200 rounded-full"></div>
                                <div className="h-6 w-24 bg-slate-200 rounded-full"></div>
                            </div>
                        </div>
                    )}
                    {error && (
                        <div className="bg-red-50 border border-red-200 text-red-800 p-4 rounded-lg">
                            <p className="font-semibold">Error</p>
                            <p className="text-sm">{error}</p>
                        </div>
                    )}
                    {!isLoading && !error && singleResult && <InventionCard invention={singleResult} onSave={onSave} />}
                    {!isLoading && !error && batchResult.length > 0 && (
                        <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
                             {batchResult.map((inv, i) => <InventionCard key={i} invention={inv} onSave={onSave} isBatch />)}
                        </div>
                    )}
                    {!isLoading && !error && !result && (
                         <div className="bg-white p-5 text-center rounded-lg border-2 border-dashed border-slate-300">
                           <p className="text-slate-500 text-sm">Your generated invention will appear here.</p>
                         </div>
                    )}
                </div>
            </div>

            <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm">
                <div className="flex justify-between items-center mb-3">
                    <h2 className="text-lg font-semibold text-slate-900">Saved Inventions ({savedInventions.length})</h2>
                    <ExportButtons inventions={savedInventions} />
                </div>
                <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2">
                    {savedInventions.length > 0 ? (
                        savedInventions.map((inv, i) => (
                            <div key={i} className="bg-slate-50 p-3 rounded-md border border-slate-200/80">
                                <p className="text-sm font-medium text-slate-700">
                                    {inv.combination?.join(' + ') || inv.prompt.split('- Combination: ')[1]?.split('\n')[0]}
                                </p>
                                <p className="text-xs text-slate-500 truncate">
                                    {inv.text.split('Invention Idea:')[1]?.split('Names:')[0].trim()}
                                </p>
                            </div>
                        ))
                    ) : (
                        <p className="text-slate-500 text-sm py-4 text-center">No inventions saved yet.</p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Results;

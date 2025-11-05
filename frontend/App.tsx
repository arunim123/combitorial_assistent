import React, { useState } from 'react';
import type { Invention, Lists, Mode, Style, GenerationResult } from './types';
import ListManager from './components/ListManager';
import Controls from './components/Controls';
import Results from './components/Results';
import { LogoIcon } from './components/icons';

const App: React.FC = () => {
  const [lists, setLists] = useState<Lists>({
    "AI & ML": ["Natural Language Processing", "Computer Vision", "Reinforcement Learning"],
    "Hardware": ["Biometric Sensors", "E-Ink Displays", "Modular Robotics"],
    "Social Concepts": ["Skill Sharing", "Peer Support", "Local Volunteering"],
  });
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [mode, setMode] = useState<Mode>('single');
  const [style, setStyle] = useState<Style>('hybrid');
  const [generationResult, setGenerationResult] = useState<GenerationResult | null>(null);
  const [savedInventions, setSavedInventions] = useState<Invention[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleItemSelect = (item: string) => {
    setSelectedItems(prev =>
      prev.includes(item) ? prev.filter(i => i !== item) : [...prev, item]
    );
  };

  const handleGenerate = async () => {
    setIsLoading(true);
    setError(null);
    setGenerationResult(null);

    const isBatch = mode === 'pairs' || mode === 'triples';
    const url = isBatch ? '/api/generate/batch' : '/api/generate';
    const body = isBatch
      ? { ideas: selectedItems, k: mode === 'pairs' ? 2 : 3, style }
      : { selectedIdeas: selectedItems, style };

    try {
      if (selectedItems.length < (isBatch ? (mode === 'pairs' ? 2 : 3) : 1)) {
        throw new Error(`Please select at least ${isBatch ? (mode === 'pairs' ? 2 : 3) : 1} item(s) for ${mode} mode.`);
      }
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || `HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      setGenerationResult(data);
    } catch (e: unknown) {
      if (e instanceof Error) {
        setError(e.message);
      } else {
        setError("An unknown error occurred.");
      }
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleSaveInvention = (invention: Invention) => {
    if(!savedInventions.some(saved => saved.prompt === invention.prompt && saved.text === invention.text)) {
      setSavedInventions(prev => [...prev, invention]);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800">
      <header className="border-b border-slate-200 bg-white/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
             <div className="flex items-center space-x-3">
               <LogoIcon className="h-8 w-8 text-indigo-600" />
               <h1 className="text-xl font-semibold text-slate-900">
                 Combinatorial Invention Assistant
               </h1>
             </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto p-4 sm:p-6 lg:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          <aside className="lg:col-span-3">
            <div className="sticky top-24">
              <ListManager 
                lists={lists} 
                setLists={setLists}
                selectedItems={selectedItems}
                onItemSelect={handleItemSelect}
              />
            </div>
          </aside>

          <div className="lg:col-span-9 grid grid-cols-1 xl:grid-cols-2 gap-8">
             <section className="xl:col-span-1">
                <Controls 
                  selectedItems={selectedItems}
                  setSelectedItems={setSelectedItems}
                  mode={mode}
                  setMode={setMode}
                  style={style}
                  setStyle={setStyle}
                  onGenerate={handleGenerate}
                  isLoading={isLoading}
                />
             </section>

             <section className="xl:col-span-1">
                <Results
                  result={generationResult}
                  savedInventions={savedInventions}
                  onSave={handleSaveInvention}
                  isLoading={isLoading}
                  error={error}
                />
             </section>
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;

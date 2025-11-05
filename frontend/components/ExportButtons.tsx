import React from 'react';
import type { Invention } from '../types';
import { DocumentArrowDownIcon } from './icons';

interface ExportButtonsProps {
  inventions: Invention[];
}

const ExportButtons: React.FC<ExportButtonsProps> = ({ inventions }) => {
  const downloadFile = (filename: string, content: string, mimeType: string) => {
    const element = document.createElement('a');
    const file = new Blob([content], { type: mimeType });
    element.href = URL.createObjectURL(file);
    element.download = filename;
    document.body.appendChild(element); // Required for this to work in FireFox
    element.click();
    document.body.removeChild(element);
  };

  const exportToJson = () => {
    const content = JSON.stringify(inventions, null, 2);
    downloadFile('inventions.json', content, 'application/json');
  };

  const exportToCsv = () => {
    if (inventions.length === 0) return;

    const headers = ['combination', 'idea', 'names', 'prompt'];
    const rows = inventions.map(inv => {
        const combination = inv.combination?.join(' + ') || inv.prompt.split('- Combination: ')[1]?.split('\n')[0] || 'N/A';
        const idea = `"${(inv.text.split('Invention Idea:')[1]?.split('Names:')[0] || inv.text).replace(/"/g, '""').trim()}"`;
        const names = `"${(inv.text.split('Names:')[1] || '').trim().replace(/, /g, '; ')}"`;
        const prompt = `"${inv.prompt.replace(/"/g, '""')}"`
        return [combination, idea, names, prompt].join(',');
    });

    const content = [headers.join(','), ...rows].join('\n');
    downloadFile('inventions.csv', content, 'text/csv;charset=utf-8;');
  };

  return (
    <div className="flex items-center gap-3">
        <button
            onClick={exportToJson}
            disabled={inventions.length === 0}
            className="flex-1 flex items-center justify-center gap-2 text-sm bg-white text-slate-700 font-medium py-2 px-3 rounded-md border border-slate-300 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
            <DocumentArrowDownIcon className="h-4 w-4" />
            JSON
        </button>
        <button
            onClick={exportToCsv}
            disabled={inventions.length === 0}
            className="flex-1 flex items-center justify-center gap-2 text-sm bg-white text-slate-700 font-medium py-2 px-3 rounded-md border border-slate-300 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
            <DocumentArrowDownIcon className="h-4 w-4" />
            CSV
        </button>
    </div>
  );
};

export default ExportButtons;

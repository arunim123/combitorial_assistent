import React from 'react';
import { XMarkIcon } from './icons';

interface PillProps {
  text: string;
  isSelected?: boolean;
  onClick?: () => void;
  onRemove?: (e: React.MouseEvent) => void;
  canRemove?: boolean;
}

const Pill: React.FC<PillProps> = ({ text, isSelected, onClick, onRemove, canRemove = false }) => {
  const baseClasses = "flex items-center gap-1.5 text-sm font-medium px-3 py-1 rounded-full transition-all duration-200";
  const colorClasses = isSelected
    ? "bg-indigo-600 text-white"
    : "bg-slate-200 text-slate-700 hover:bg-slate-300";
  const clickableClasses = onClick ? "cursor-pointer" : "";

  return (
    <div className={`${baseClasses} ${colorClasses} ${clickableClasses}`} onClick={onClick}>
      <span>{text}</span>
      {canRemove && onRemove && (
        <button
          onClick={onRemove}
          className={`rounded-full p-0.5 -mr-1.5 transition-colors ${
            isSelected ? 'hover:bg-indigo-500' : 'hover:bg-slate-400/50'
          }`}
          aria-label={`Remove ${text}`}
        >
          <XMarkIcon className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
};

export default Pill;

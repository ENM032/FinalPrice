import React, { useState } from 'react';
import { BookmarkPlus, BookmarkCheck } from 'lucide-react';

interface SaveCalculationButtonProps {
  onSave: () => Promise<void> | void;
  label?: string;
  className?: string;
}

export const SaveCalculationButton: React.FC<SaveCalculationButtonProps> = ({
  onSave,
  label = 'Save to History',
  className = '',
}) => {
  const [isSaved, setIsSaved] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const handleSaveClick = async () => {
    if (isSaving || isSaved) return;
    try {
      setIsSaving(true);
      await onSave();
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 2200);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <button
      onClick={handleSaveClick}
      disabled={isSaving}
      title="Save calculation to local SQLite history"
      className={`flex items-center justify-center space-x-1.5 px-3 py-2.5 rounded-xl border text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
        isSaved
          ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40'
          : 'bg-slate-800 hover:bg-slate-700/80 text-white border-slate-700 hover:border-slate-600'
      } ${className}`}
    >
      {isSaved ? (
        <>
          <BookmarkCheck className="w-4 h-4 text-emerald-400" />
          <span className="text-emerald-400">Saved to SQLite</span>
        </>
      ) : (
        <>
          <BookmarkPlus className="w-4 h-4 text-emerald-400" />
          <span>{label}</span>
        </>
      )}
    </button>
  );
};

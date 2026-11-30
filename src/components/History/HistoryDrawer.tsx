import React, { useRef } from 'react';
import {
  X,
  Search,
  Star,
  Trash2,
  Download,
  Upload,
  Clock,
  ArrowRight,
  Receipt,
  Building2,
  Wallet,
  Landmark,
} from 'lucide-react';
import { formatCurrency } from '../../utils/currency';
import type { CalculationHistoryItem, HistoryFilterOptions } from '../../types/history';
import type { AppMode } from '../Navbar';

interface HistoryDrawerProps {
  isOpen: boolean;
  historyItems: CalculationHistoryItem[];
  loading: boolean;
  filter: HistoryFilterOptions;
  onClose: () => void;
  onFilterChange: (filter: HistoryFilterOptions) => void;
  onToggleFavorite: (id: string) => void;
  onDeleteItem: (id: string) => void;
  onClearAll: () => void;
  onExport: () => void;
  onImport: (file: File) => void;
  onRestoreCalculation: (item: CalculationHistoryItem) => void;
}

export const HistoryDrawer: React.FC<HistoryDrawerProps> = ({
  isOpen,
  historyItems,
  loading,
  filter,
  onClose,
  onFilterChange,
  onToggleFavorite,
  onDeleteItem,
  onClearAll,
  onExport,
  onImport,
  onRestoreCalculation,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/80 backdrop-blur-sm">
      <div className="bg-slate-900 border-l border-slate-800 w-full max-w-lg h-full flex flex-col justify-between shadow-2xl relative">
        <DrawerHeader filter={filter} onClose={onClose} onFilterChange={onFilterChange} />
        <DrawerContent
          historyItems={historyItems}
          loading={loading}
          onClose={onClose}
          onToggleFavorite={onToggleFavorite}
          onDeleteItem={onDeleteItem}
          onRestoreCalculation={onRestoreCalculation}
        />
        <DrawerFooter
          hasItems={historyItems.length > 0}
          onExport={onExport}
          onImport={onImport}
          onClearAll={onClearAll}
        />
      </div>
    </div>
  );
};

interface DrawerHeaderProps {
  filter: HistoryFilterOptions;
  onClose: () => void;
  onFilterChange: (filter: HistoryFilterOptions) => void;
}

const DrawerHeader: React.FC<DrawerHeaderProps> = ({ filter, onClose, onFilterChange }) => (
  <div className="p-4 sm:p-5 border-b border-slate-800 space-y-3">
    <div className="flex items-center justify-between">
      <div className="flex items-center space-x-2">
        <Clock className="w-5 h-5 text-emerald-400" />
        <h2 className="text-base sm:text-lg font-bold text-white">Calculation History</h2>
        <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">
          SQLite
        </span>
      </div>
      <button
        onClick={onClose}
        className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
      >
        <X className="w-5 h-5" />
      </button>
    </div>

    <div className="relative flex items-center">
      <Search className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
      <input
        type="text"
        value={filter.searchQuery || ''}
        onChange={(e) => onFilterChange({ ...filter, searchQuery: e.target.value })}
        placeholder="Search by title, category, or notes..."
        className="w-full bg-slate-950 border border-slate-700/80 focus:border-emerald-500 rounded-xl py-2 pl-9 pr-3 text-xs text-white placeholder:text-slate-500 focus:outline-none"
      />
    </div>

    <FilterPills filter={filter} onSelect={onFilterChange} />
  </div>
);

interface DrawerContentProps {
  historyItems: CalculationHistoryItem[];
  loading: boolean;
  onClose: () => void;
  onToggleFavorite: (id: string) => void;
  onDeleteItem: (id: string) => void;
  onRestoreCalculation: (item: CalculationHistoryItem) => void;
}

const DrawerContent: React.FC<DrawerContentProps> = ({
  historyItems,
  loading,
  onClose,
  onToggleFavorite,
  onDeleteItem,
  onRestoreCalculation,
}) => {
  if (loading) {
    return <div className="text-center py-12 text-slate-400 text-xs">Loading history from SQLite...</div>;
  }

  if (historyItems.length === 0) {
    return <EmptyHistoryState />;
  }

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-3">
      {historyItems.map((item) => (
        <HistoryItemCard
          key={item.id}
          item={item}
          onToggleFavorite={() => onToggleFavorite(item.id)}
          onDelete={() => onDeleteItem(item.id)}
          onRestore={() => {
            onRestoreCalculation(item);
            onClose();
          }}
        />
      ))}
    </div>
  );
};

const EmptyHistoryState: React.FC = () => (
  <div className="flex-1 flex flex-col items-center justify-center p-6 text-center space-y-2 text-slate-400 text-xs">
    <Clock className="w-8 h-8 text-slate-600 mx-auto" />
    <p className="font-semibold text-slate-300">No saved calculations found</p>
    <p className="text-[11px] text-slate-500 max-w-xs mx-auto">
      Click "Save to History" in any calculation receipt to securely store items in your local SQLite database.
    </p>
  </div>
);

interface DrawerFooterProps {
  hasItems: boolean;
  onExport: () => void;
  onImport: (file: File) => void;
  onClearAll: () => void;
}

const DrawerFooter: React.FC<DrawerFooterProps> = ({ hasItems, onExport, onImport, onClearAll }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    onImport(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="p-4 border-t border-slate-800 bg-slate-950/60 flex items-center justify-between text-xs">
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileUpload}
        accept=".sqlite,.db"
        className="hidden"
      />
      <div className="flex items-center space-x-2">
        <button
          onClick={onExport}
          title="Download local SQLite database"
          className="inline-flex items-center space-x-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export .db</span>
        </button>

        <button
          onClick={() => fileInputRef.current?.click()}
          title="Restore from SQLite database file"
          className="inline-flex items-center space-x-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
        >
          <Upload className="w-3.5 h-3.5" />
          <span>Import</span>
        </button>
      </div>

      {hasItems && (
        <button
          onClick={onClearAll}
          className="text-xs text-rose-400 hover:text-rose-300 flex items-center space-x-1 transition-colors cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Clear All</span>
        </button>
      )}
    </div>
  );
};

interface FilterPillsProps {
  filter: HistoryFilterOptions;
  onSelect: (updated: HistoryFilterOptions) => void;
}

const FilterPills: React.FC<FilterPillsProps> = ({ filter, onSelect }) => {
  const modes: { label: string; mode: 'all' | AppMode }[] = [
    { label: 'All', mode: 'all' },
    { label: 'Platform Fees', mode: 'platform_fees' },
    { label: 'Property', mode: 'property' },
    { label: 'Salary', mode: 'salary' },
    { label: 'Finance', mode: 'finance' },
  ];

  return (
    <div className="flex items-center space-x-1.5 overflow-x-auto no-scrollbar pt-1">
      {modes.map((item) => (
        <button
          key={item.mode}
          onClick={() => onSelect({ ...filter, mode: item.mode })}
          className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap transition-all cursor-pointer ${
            filter.mode === item.mode
              ? 'bg-emerald-500 text-slate-950 font-bold'
              : 'bg-slate-950 border border-slate-800 text-slate-400 hover:text-slate-200'
          }`}
        >
          {item.label}
        </button>
      ))}

      <button
        onClick={() => onSelect({ ...filter, onlyFavorites: !filter.onlyFavorites })}
        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold flex items-center space-x-1 whitespace-nowrap transition-all cursor-pointer ${
          filter.onlyFavorites
            ? 'bg-amber-400 text-slate-950 font-bold'
            : 'bg-slate-950 border border-slate-800 text-slate-400 hover:text-slate-200'
        }`}
      >
        <Star className="w-3 h-3 fill-current" />
        <span>Starred</span>
      </button>
    </div>
  );
};

interface HistoryItemCardProps {
  item: CalculationHistoryItem;
  onToggleFavorite: () => void;
  onDelete: () => void;
  onRestore: () => void;
}

function getModeIcon(mode: AppMode) {
  if (mode === 'platform_fees') return <Receipt className="w-3.5 h-3.5 text-blue-400" />;
  if (mode === 'property') return <Building2 className="w-3.5 h-3.5 text-emerald-400" />;
  if (mode === 'salary') return <Wallet className="w-3.5 h-3.5 text-amber-400" />;
  return <Landmark className="w-3.5 h-3.5 text-teal-400" />;
}

const HistoryItemCard: React.FC<HistoryItemCardProps> = ({
  item,
  onToggleFavorite,
  onDelete,
  onRestore,
}) => {
  const formattedDate = new Date(item.createdAt).toLocaleDateString('en-ZA', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div className="p-3.5 rounded-2xl bg-slate-950/70 border border-slate-800/80 hover:border-slate-700 transition-all space-y-2.5">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center space-x-2">
          {getModeIcon(item.mode)}
          <span className="text-[11px] uppercase font-bold tracking-wider text-slate-400">
            {item.subCategory}
          </span>
          <span className="text-[10px] text-slate-500">• {formattedDate}</span>
        </div>

        <div className="flex items-center space-x-1">
          <button
            onClick={onToggleFavorite}
            className={`p-1 rounded hover:bg-slate-800 cursor-pointer ${
              item.isFavorite ? 'text-amber-400' : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            <Star className={`w-3.5 h-3.5 ${item.isFavorite ? 'fill-current' : ''}`} />
          </button>
          <button
            onClick={onDelete}
            className="p-1 rounded text-slate-500 hover:text-rose-400 hover:bg-slate-800 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="flex items-end justify-between gap-2">
        <div>
          <h4 className="text-xs sm:text-sm font-bold text-white line-clamp-1">{item.title}</h4>
          {item.notes && <p className="text-[11px] text-slate-400 line-clamp-1 mt-0.5">{item.notes}</p>}
        </div>

        <div className="text-right shrink-0 font-mono text-sm sm:text-base font-extrabold text-emerald-400 tabular-nums">
          {formatCurrency(item.primaryAmount, item.currency)}
        </div>
      </div>

      <div className="pt-2 border-t border-slate-800/60 flex justify-end">
        <button
          onClick={onRestore}
          className="inline-flex items-center space-x-1 px-3 py-1 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 text-xs font-semibold border border-emerald-500/30 transition-all cursor-pointer"
        >
          <span>Load into Calculator</span>
          <ArrowRight className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
};

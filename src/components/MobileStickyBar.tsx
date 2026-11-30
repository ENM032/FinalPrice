import React from 'react';
import { ArrowDown, ReceiptText } from 'lucide-react';
import { formatCurrency } from '../utils/currency';

interface MobileStickyBarProps {
  label: string;
  amount: number;
  periodLabel?: string;
  onScrollToReceipt: () => void;
}

export const MobileStickyBar: React.FC<MobileStickyBarProps> = ({
  label,
  amount,
  periodLabel,
  onScrollToReceipt,
}) => {
  return (
    <div className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-slate-950/95 backdrop-blur-lg border-t border-slate-800/90 px-4 py-3 shadow-2xl safe-area-pb">
      <div className="flex items-center justify-between gap-3 max-w-lg mx-auto">
        <div className="min-w-0">
          <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block truncate">
            {label}
          </span>
          <div className="font-mono text-xl sm:text-2xl font-black text-emerald-400 tabular-nums truncate">
            {formatCurrency(amount)}
            {periodLabel && <span className="text-xs font-normal text-slate-400 ml-1">{periodLabel}</span>}
          </div>
        </div>

        <button
          type="button"
          onClick={onScrollToReceipt}
          className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold shadow-lg shadow-emerald-500/20 shrink-0 transition-all cursor-pointer"
        >
          <ReceiptText className="w-3.5 h-3.5" />
          <span>Breakdown</span>
          <ArrowDown className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
};

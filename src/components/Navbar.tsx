import React from 'react';
import { Calculator, Sliders, Target, RotateCcw, Landmark, Receipt, Building2, Wallet } from 'lucide-react';

export type AppMode = 'platform_fees' | 'property' | 'salary' | 'finance';

interface NavbarProps {
  appMode: AppMode;
  hasCustomOverrides: boolean;
  onToggleAppMode: (mode: AppMode) => void;
  onOpenSettings: () => void;
  onOpenTargetBudget: () => void;
  onResetRates: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  appMode,
  hasCustomOverrides,
  onToggleAppMode,
  onOpenSettings,
  onOpenTargetBudget,
  onResetRates,
}) => {
  return (
    <header className="border-b border-slate-800 bg-slate-900/95 backdrop-blur-md sticky top-0 z-40 transition-all">
      <div className="max-w-6xl 2xl:max-w-7xl 3xl:max-w-[1600px] mx-auto px-3 sm:px-6 3xl:px-8">
        {/* Top bar on desktop / primary row */}
        <div className="h-16 flex items-center justify-between gap-3">
          {/* Brand */}
          <div className="flex items-center space-x-2.5 sm:space-x-3 shrink-0">
            <div className="w-9 h-9 sm:w-10 sm:h-10 2xl:w-12 2xl:h-12 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center shadow-lg shadow-emerald-500/20 shrink-0">
              <Calculator className="w-5 h-5 2xl:w-6 2xl:h-6 text-slate-950 stroke-[2.5]" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-extrabold text-base sm:text-xl 2xl:text-2xl tracking-tight text-white">
                  Final<span className="text-emerald-400">Price</span>
                </span>
                <span className="hidden xs:inline-block text-[10px] 2xl:text-xs font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  Transparent
                </span>
              </div>
              <p className="text-[11px] 2xl:text-xs text-slate-400 hidden md:block">
                Vehicle, property, salary & marketplace calculators
              </p>
            </div>
          </div>

          {/* Desktop / Tablet Center Navigation (hidden on mobile, rendered in bottom row) */}
          <div className="hidden lg:flex items-center p-1 bg-slate-950/80 border border-slate-800 rounded-xl">
            <NavButtons appMode={appMode} onSelectMode={onToggleAppMode} />
          </div>

          {/* Right Action Tools */}
          <div className="flex items-center space-x-1.5 sm:space-x-2">
            {appMode === 'platform_fees' && hasCustomOverrides && (
              <button
                onClick={onResetRates}
                title="Reset fees to platform defaults"
                className="inline-flex items-center text-xs 2xl:text-sm font-medium text-amber-400 hover:text-amber-300 bg-amber-400/10 hover:bg-amber-400/20 px-2.5 py-1.5 rounded-lg border border-amber-400/20 transition-all cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5 sm:mr-1" />
                <span className="hidden sm:inline">Reset</span>
              </button>
            )}

            {appMode === 'platform_fees' && (
              <>
                <button
                  onClick={onOpenTargetBudget}
                  className="inline-flex items-center text-xs 2xl:text-sm font-semibold text-slate-200 hover:text-white bg-slate-800 hover:bg-slate-700/80 px-2.5 sm:px-3 py-1.5 rounded-xl border border-slate-700 transition-all cursor-pointer"
                >
                  <Target className="w-3.5 h-3.5 sm:mr-1.5 text-teal-400" />
                  <span className="hidden sm:inline">Target Budget</span>
                </button>

                <button
                  onClick={onOpenSettings}
                  className="inline-flex items-center text-xs 2xl:text-sm font-semibold text-slate-200 hover:text-white bg-slate-800 hover:bg-slate-700/80 px-2.5 sm:px-3 py-1.5 rounded-xl border border-slate-700 transition-all cursor-pointer relative"
                >
                  <Sliders className="w-3.5 h-3.5 sm:mr-1.5 text-emerald-400" />
                  <span className="hidden sm:inline">Edit Rates</span>
                  {hasCustomOverrides && (
                    <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-amber-400 rounded-full animate-pulse" />
                  )}
                </button>
              </>
            )}
          </div>
        </div>

        {/* Mobile / Tablet Horizontal Scrollable Navigation Row (< lg) */}
        <div className="lg:hidden pb-2.5 pt-0.5 overflow-x-auto no-scrollbar">
          <div className="flex items-center p-1 bg-slate-950/90 border border-slate-800 rounded-xl min-w-max">
            <NavButtons appMode={appMode} onSelectMode={onToggleAppMode} />
          </div>
        </div>
      </div>
    </header>
  );
};

interface NavButtonsProps {
  appMode: AppMode;
  onSelectMode: (mode: AppMode) => void;
}

const NavButtons: React.FC<NavButtonsProps> = ({ appMode, onSelectMode }) => {
  return (
    <>
      <button
        onClick={() => onSelectMode('platform_fees')}
        className={`flex items-center space-x-1.5 px-3 2xl:px-4 py-1.5 rounded-lg text-xs 2xl:text-sm font-semibold transition-all cursor-pointer whitespace-nowrap ${
          appMode === 'platform_fees'
            ? 'bg-slate-800 text-emerald-400 shadow-sm'
            : 'text-slate-400 hover:text-slate-200'
        }`}
      >
        <Receipt className="w-3.5 h-3.5 2xl:w-4 2xl:h-4" />
        <span>Platform Fees</span>
      </button>
      <button
        onClick={() => onSelectMode('property')}
        className={`flex items-center space-x-1.5 px-3 2xl:px-4 py-1.5 rounded-lg text-xs 2xl:text-sm font-semibold transition-all cursor-pointer whitespace-nowrap ${
          appMode === 'property'
            ? 'bg-slate-800 text-emerald-400 shadow-sm'
            : 'text-slate-400 hover:text-slate-200'
        }`}
      >
        <Building2 className="w-3.5 h-3.5 2xl:w-4 2xl:h-4" />
        <span>Property Cost</span>
      </button>
      <button
        onClick={() => onSelectMode('salary')}
        className={`flex items-center space-x-1.5 px-3 2xl:px-4 py-1.5 rounded-lg text-xs 2xl:text-sm font-semibold transition-all cursor-pointer whitespace-nowrap ${
          appMode === 'salary'
            ? 'bg-slate-800 text-emerald-400 shadow-sm'
            : 'text-slate-400 hover:text-slate-200'
        }`}
      >
        <Wallet className="w-3.5 h-3.5 2xl:w-4 2xl:h-4" />
        <span>Salary & Tax</span>
      </button>
      <button
        onClick={() => onSelectMode('finance')}
        className={`flex items-center space-x-1.5 px-3 2xl:px-4 py-1.5 rounded-lg text-xs 2xl:text-sm font-semibold transition-all cursor-pointer whitespace-nowrap ${
          appMode === 'finance'
            ? 'bg-slate-800 text-teal-400 shadow-sm'
            : 'text-slate-400 hover:text-slate-200'
        }`}
      >
        <Landmark className="w-3.5 h-3.5 2xl:w-4 2xl:h-4" />
        <span>Finance Loan</span>
      </button>
    </>
  );
};

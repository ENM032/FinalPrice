import React from 'react';
import { Plus, Building2, HelpCircle } from 'lucide-react';
import { formatCurrency, sanitizeNumericInput } from '../../utils/currency';
import type { PropertyCalculationInput } from '../../types/property';

interface PropertyCalculatorCardProps {
  input: PropertyCalculationInput;
  onChange: (updated: Partial<PropertyCalculationInput>) => void;
}

const PROPERTY_PRICE_INCREMENTS = [50000, 100000, 250000, 500000];
const DEPOSIT_PERCENTAGES = [0, 5, 10, 15, 20];

export const PropertyCalculatorCard: React.FC<PropertyCalculatorCardProps> = ({
  input,
  onChange,
}) => {
  const handlePriceChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const newPrice = sanitizeNumericInput(event.target.value);
    const newDeposit = Math.round(newPrice * 0.1); // default 10% deposit
    const newBond = Math.max(0, newPrice - newDeposit);
    onChange({ purchasePrice: newPrice, depositAmount: newDeposit, bondAmount: newBond });
  };

  const handleIncrementPrice = (increment: number) => {
    const newPrice = input.purchasePrice + increment;
    const currentDepositRatio = input.purchasePrice > 0 ? input.depositAmount / input.purchasePrice : 0.1;
    const newDeposit = Math.round(newPrice * currentDepositRatio);
    const newBond = Math.max(0, newPrice - newDeposit);
    onChange({ purchasePrice: newPrice, depositAmount: newDeposit, bondAmount: newBond });
  };

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 sm:p-7 shadow-xl space-y-6">
      {/* Asking / Purchase Price */}
      <div>
        <label htmlFor="property-price" className="text-sm font-semibold text-slate-200 block mb-2">
          Property Asking / Purchase Price
        </label>
        <div className="relative flex items-center">
          <span className="absolute left-4 font-mono font-bold text-xl sm:text-2xl text-emerald-400 select-none">
            R
          </span>
          <input
            id="property-price"
            type="text"
            inputMode="decimal"
            value={input.purchasePrice === 0 ? '' : input.purchasePrice}
            onChange={handlePriceChange}
            placeholder="e.g. 1500000"
            className="w-full bg-slate-950 border-2 border-slate-700/80 hover:border-slate-600 focus:border-emerald-500 rounded-2xl py-3.5 pl-12 pr-4 text-xl sm:text-3xl font-mono font-bold text-white tracking-tight tabular-nums focus:outline-none transition-all placeholder:text-slate-600"
          />
        </div>

        {/* Quick Increment Chips */}
        <div className="flex flex-wrap gap-2 mt-3">
          {PROPERTY_PRICE_INCREMENTS.map((increment) => (
            <button
              key={increment}
              type="button"
              onClick={() => handleIncrementPrice(increment)}
              className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700/80 text-xs font-semibold text-slate-300 hover:text-white border border-slate-700 transition-all cursor-pointer"
            >
              <Plus className="w-3 h-3 text-emerald-400" />
              <span>{formatCurrency(increment, 'R', 0)}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Developer Purchase (VAT Inclusive) Toggle */}
      <DeveloperToggleSection
        isPurchasedFromDeveloper={input.isPurchasedFromDeveloper}
        onToggle={(checked) => onChange({ isPurchasedFromDeveloper: checked })}
      />

      {/* Bond Financing Toggle & Deposit */}
      <BondFinancingSection
        purchasePrice={input.purchasePrice}
        isFinancedByBond={input.isFinancedByBond}
        depositAmount={input.depositAmount}
        bondAmount={input.bondAmount}
        onToggleBond={(checked) => onChange({ isFinancedByBond: checked })}
        onDepositChange={(deposit) =>
          onChange({ depositAmount: deposit, bondAmount: Math.max(0, input.purchasePrice - deposit) })
        }
      />

      {/* Sundries Toggle */}
      <SundriesSection
        includeSundries={input.includeSundries}
        onToggle={(checked) => onChange({ includeSundries: checked })}
      />
    </div>
  );
};

interface DeveloperToggleSectionProps {
  isPurchasedFromDeveloper: boolean;
  onToggle: (checked: boolean) => void;
}

const DeveloperToggleSection: React.FC<DeveloperToggleSectionProps> = ({
  isPurchasedFromDeveloper,
  onToggle,
}) => {
  return (
    <div className="pt-4 border-t border-slate-800">
      <label className="flex items-start justify-between p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800 hover:border-slate-700 cursor-pointer transition-all">
        <div className="pr-3">
          <div className="flex items-center space-x-2">
            <Building2 className="w-4 h-4 text-emerald-400" />
            <span className="text-xs sm:text-sm font-semibold text-slate-200">
              Purchasing from a Developer (VAT Inclusive)
            </span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            New developments include 15% VAT in the purchase price, exempting you from SARS Transfer Duty.
          </p>
        </div>
        <input
          type="checkbox"
          checked={isPurchasedFromDeveloper}
          onChange={(e) => onToggle(e.target.checked)}
          className="mt-1 w-4 h-4 rounded border-slate-600 text-emerald-500 focus:ring-emerald-500 bg-slate-800 cursor-pointer"
        />
      </label>
    </div>
  );
};

interface BondFinancingSectionProps {
  purchasePrice: number;
  isFinancedByBond: boolean;
  depositAmount: number;
  bondAmount: number;
  onToggleBond: (checked: boolean) => void;
  onDepositChange: (deposit: number) => void;
}

const BondFinancingSection: React.FC<BondFinancingSectionProps> = ({
  purchasePrice,
  isFinancedByBond,
  depositAmount,
  bondAmount,
  onToggleBond,
  onDepositChange,
}) => {
  const depositPercent = purchasePrice > 0 ? (depositAmount / purchasePrice) * 100 : 0;

  return (
    <div className="pt-4 border-t border-slate-800 space-y-3">
      <label className="flex items-start justify-between p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800 hover:border-slate-700 cursor-pointer transition-all">
        <div className="pr-3">
          <span className="text-xs sm:text-sm font-semibold text-slate-200 block">
            Financing with a Mortgage Bond
          </span>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Includes bond registration attorney fees, deeds registry charges, and statutory bank initiation fee.
          </p>
        </div>
        <input
          type="checkbox"
          checked={isFinancedByBond}
          onChange={(e) => onToggleBond(e.target.checked)}
          className="mt-1 w-4 h-4 rounded border-slate-600 text-emerald-500 focus:ring-emerald-500 bg-slate-800 cursor-pointer"
        />
      </label>

      {isFinancedByBond && (
        <div className="p-3.5 rounded-2xl bg-slate-950/40 border border-slate-800/80 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-300">Deposit / Equity Out of Pocket</span>
            <span className="font-mono text-xs font-bold text-emerald-400">
              {formatCurrency(depositAmount)} ({depositPercent.toFixed(0)}%)
            </span>
          </div>

          <div className="grid grid-cols-5 gap-1.5">
            {DEPOSIT_PERCENTAGES.map((percent) => (
              <button
                key={percent}
                type="button"
                onClick={() => onDepositChange(Math.round(purchasePrice * (percent / 100)))}
                className={`py-1.5 rounded-lg text-center text-xs font-semibold border transition-all cursor-pointer ${
                  Math.abs(depositPercent - percent) < 0.5
                    ? 'border-emerald-500 bg-emerald-500/10 text-emerald-400'
                    : 'border-slate-800 bg-slate-900 text-slate-400 hover:border-slate-700'
                }`}
              >
                {percent}%
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between text-xs text-slate-400 pt-1 border-t border-slate-800/60">
            <span>Financed Bond Amount:</span>
            <span className="font-mono font-bold text-slate-200">{formatCurrency(bondAmount)}</span>
          </div>
        </div>
      )}
    </div>
  );
};

interface SundriesSectionProps {
  includeSundries: boolean;
  onToggle: (checked: boolean) => void;
}

const SundriesSection: React.FC<SundriesSectionProps> = ({ includeSundries, onToggle }) => {
  return (
    <div className="pt-4 border-t border-slate-800">
      <label className="flex items-center justify-between p-3 rounded-xl bg-slate-950/60 border border-slate-800 cursor-pointer">
        <div>
          <span className="text-xs font-medium text-slate-200 flex items-center space-x-1.5">
            <span>Include Estimated Disbursements & Sundries</span>
            <HelpCircle className="w-3 h-3 text-slate-400" />
          </span>
          <span className="text-[11px] text-slate-400">
            Rates clearance, FICA compliance, electronic instructions & post/petties (~R4,830 incl. VAT).
          </span>
        </div>
        <input
          type="checkbox"
          checked={includeSundries}
          onChange={(e) => onToggle(e.target.checked)}
          className="w-4 h-4 rounded border-slate-600 text-emerald-500 focus:ring-emerald-500 bg-slate-800 cursor-pointer"
        />
      </label>
    </div>
  );
};

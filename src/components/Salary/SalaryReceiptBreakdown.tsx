import React, { useState } from 'react';
import { Copy, Check, Share2, Landmark, AlertCircle, PiggyBank } from 'lucide-react';
import { formatCurrency } from '../../utils/currency';
import { copyTextToClipboard } from '../../utils/share';
import { SaveCalculationButton } from '../History/SaveCalculationButton';
import type { SalaryCalculationResult, SalaryBreakdownItem } from '../../types/salary';

interface SalaryReceiptBreakdownProps {
  result: SalaryCalculationResult;
  onFinanceFromSalary: (netSalary: number) => void;
  onSaveToHistory?: () => void;
}

function formatSalaryQuoteText(result: SalaryCalculationResult): string {
  const lines: string[] = [
    `🇿🇦 South African Salary & Tax Breakdown`,
    `----------------------------------------`,
    `Gross Remuneration: ${formatCurrency(result.grossSalaryMonthly)}/mo (${formatCurrency(result.grossSalaryAnnual)}/yr)`,
    `Pension/Provident (s11F): -${formatCurrency(result.pensionDeductionMonthly)}/mo`,
    `Taxable Income: ${formatCurrency(result.taxableIncomeMonthly)}/mo`,
    `SARS PAYE Tax: -${formatCurrency(result.payeTaxMonthly)}/mo (Effective: ${result.effectiveTaxRate.toFixed(1)}%, Marginal: ${result.marginalTaxRate}%)`,
    `UIF Deduction: -${formatCurrency(result.uifMonthly)}/mo`,
    `Total Deductions: -${formatCurrency(result.totalDeductionsMonthly)}/mo`,
    `----------------------------------------`,
    `👉 Net Take-Home Pay: ${formatCurrency(result.netSalaryMonthly)}/month`,
    `Annual Net Pay: ${formatCurrency(result.netSalaryAnnual)}/year`,
  ];

  if (result.taxSavedByPensionMonthly > 0) {
    lines.push(`Pension Tax Savings: ${formatCurrency(result.taxSavedByPensionMonthly)} saved each month`);
  }

  lines.push(`----------------------------------------`);
  lines.push(`Calculated via FinalPrice: ${window.location.origin}`);

  return lines.join('\n');
}

export const SalaryReceiptBreakdown: React.FC<SalaryReceiptBreakdownProps> = ({
  result,
  onFinanceFromSalary,
  onSaveToHistory,
}) => {
  const [copiedBreakdown, setCopiedBreakdown] = useState(false);
  const [copiedShareUrl, setCopiedShareUrl] = useState(false);

  const handleCopyBreakdown = async () => {
    const text = formatSalaryQuoteText(result);
    const success = await copyTextToClipboard(text);
    if (success) {
      setCopiedBreakdown(true);
      setTimeout(() => setCopiedBreakdown(false), 2000);
    }
  };

  const handleCopyShareUrl = async () => {
    const currentUrl = new URL(window.location.href);
    currentUrl.searchParams.set('mode', 'salary');
    currentUrl.searchParams.set('amount', result.grossSalaryMonthly.toString());
    const success = await copyTextToClipboard(currentUrl.toString());
    if (success) {
      setCopiedShareUrl(true);
      setTimeout(() => setCopiedShareUrl(false), 2000);
    }
  };

  return (
    <div className="bg-gradient-to-b from-slate-900 to-slate-950 border border-slate-800 rounded-3xl p-5 sm:p-7 shadow-2xl relative overflow-hidden flex flex-col justify-between">
      <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

      <div>
        {/* Header & Badges */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-5">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-white">Net Take-Home Pay</h2>
            <p className="text-xs text-slate-400 mt-0.5">SARS PAYE & Statutory Deductions</p>
          </div>
          <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            {result.effectiveTaxRate.toFixed(1)}% effective tax
          </span>
        </div>

        {/* Big Total Hero */}
        <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-4 sm:p-5 mb-5 text-center">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 block mb-1">
            Disposable Monthly Income
          </span>
          <div className="font-mono text-3xl sm:text-4xl md:text-5xl font-black text-emerald-400 tracking-tight tabular-nums">
            {formatCurrency(result.netSalaryMonthly)}
            <span className="text-sm font-normal text-slate-400 ml-1">/mo</span>
          </div>
          <div className="text-xs text-slate-400 mt-2">
            Annual: {formatCurrency(result.netSalaryAnnual)}/yr | Marginal Bracket: {result.marginalTaxRate}%
          </div>
        </div>

        {/* Tax Saving Pill if Pension active */}
        {result.taxSavedByPensionMonthly > 0 && (
          <div className="p-3 rounded-2xl bg-teal-950/30 border border-teal-500/30 mb-5 flex items-center justify-between text-xs">
            <span className="flex items-center space-x-1.5 text-teal-300 font-medium">
              <PiggyBank className="w-4 h-4" />
              <span>Pension Tax Shield</span>
            </span>
            <span className="font-mono font-bold text-teal-400">
              Saves +{formatCurrency(result.taxSavedByPensionMonthly)}/mo in tax
            </span>
          </div>
        )}

        {/* Itemized Payslip Table */}
        <div className="space-y-3 mb-6">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 px-1">
            Itemized Payslip Statement
          </div>
          <div className="divide-y divide-slate-800/80 rounded-2xl bg-slate-950/40 border border-slate-800/80 p-3 sm:p-4">
            {result.breakdownItems.map((item) => (
              <SalaryItemRow key={item.id} item={item} />
            ))}
          </div>
        </div>
      </div>

      {/* Action Buttons & Disclaimer */}
      <div className="space-y-4 pt-4 border-t border-slate-800">
        <button
          onClick={() => onFinanceFromSalary(result.netSalaryMonthly)}
          className="w-full flex items-center justify-center space-x-2 px-4 py-2.5 rounded-xl bg-teal-500/10 hover:bg-teal-500/20 text-teal-400 border border-teal-500/30 text-xs sm:text-sm font-bold transition-all cursor-pointer shadow-sm hover:shadow-teal-500/10"
        >
          <Landmark className="w-4 h-4" />
          <span>Check Vehicle or Home Finance for this Salary</span>
        </button>

        <div className={`grid ${onSaveToHistory ? 'grid-cols-3' : 'grid-cols-2'} gap-2 sm:gap-3`}>
          {onSaveToHistory && (
            <SaveCalculationButton onSave={onSaveToHistory} label="Save" />
          )}

          <button
            onClick={handleCopyBreakdown}
            className="flex items-center justify-center space-x-2 px-3 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700/80 text-xs sm:text-sm font-semibold text-white border border-slate-700 transition-all cursor-pointer"
          >
            {copiedBreakdown ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            <span>{copiedBreakdown ? 'Copied' : 'Copy'}</span>
          </button>

          <button
            onClick={handleCopyShareUrl}
            className="flex items-center justify-center space-x-2 px-3 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700/80 text-xs sm:text-sm font-semibold text-white border border-slate-700 transition-all cursor-pointer"
          >
            {copiedShareUrl ? <Check className="w-4 h-4 text-emerald-400" /> : <Share2 className="w-4 h-4" />}
            <span>{copiedShareUrl ? 'Copied' : 'Share'}</span>
          </button>
        </div>

        <div className="flex items-start space-x-2 text-[11px] text-slate-400 bg-slate-900/60 p-2.5 rounded-xl border border-slate-800">
          <AlertCircle className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
          <span>
            Calculated under standard SARS PAYE statutory rates, primary/senior rebates, Section 6A medical tax credits, and statutory UIF rules.
          </span>
        </div>
      </div>
    </div>
  );
};

interface SalaryItemRowProps {
  item: SalaryBreakdownItem;
}

const SalaryItemRow: React.FC<SalaryItemRowProps> = ({ item }) => {
  const isIncome = item.category === 'income';
  const isTakeHome = item.category === 'take_home';
  const isTax = item.category === 'tax';

  return (
    <div className="flex items-center justify-between py-2.5 first:pt-0 last:pb-0">
      <div className="pr-2">
        <div className="flex items-center space-x-2">
          <span className={`text-xs sm:text-sm font-medium ${isTakeHome ? 'text-white font-bold' : isIncome ? 'text-slate-200 font-semibold' : 'text-slate-300'}`}>
            {item.name}
          </span>
          {!isIncome && item.percentageOfGross > 0 && (
            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-slate-400">
              {item.percentageOfGross.toFixed(1)}%
            </span>
          )}
        </div>
        {item.description && !isIncome && !isTakeHome && (
          <p className="text-[11px] text-slate-400 mt-0.5">{item.description}</p>
        )}
      </div>

      <div className="font-mono text-xs sm:text-sm font-bold tracking-tight text-right shrink-0 tabular-nums">
        <span
          className={
            isTakeHome
              ? 'text-emerald-400 text-sm font-black'
              : isTax
              ? 'text-rose-400'
              : isIncome
              ? 'text-white'
              : 'text-slate-300'
          }
        >
          {isIncome || isTakeHome ? '' : '- '}
          {formatCurrency(item.monthlyAmount)}
        </span>
      </div>
    </div>
  );
};

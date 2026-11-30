import React, { useState } from 'react';
import { Copy, Check, Share2, Landmark, AlertCircle } from 'lucide-react';
import { formatCurrency } from '../../utils/currency';
import { copyTextToClipboard } from '../../utils/share';
import { SaveCalculationButton } from '../History/SaveCalculationButton';
import type { PropertyCalculationResult, PropertyFeeLineItem } from '../../types/property';

interface PropertyReceiptBreakdownProps {
  result: PropertyCalculationResult;
  onFinanceBond: (bondAmount: number) => void;
  onSaveToHistory?: () => void;
}

function formatPropertyQuoteText(result: PropertyCalculationResult): string {
  const lines: string[] = [
    `🏠 South African Property Purchase Cost Breakdown`,
    `----------------------------------------`,
    `Property Asking Price: ${formatCurrency(result.purchasePrice)}`,
    `SARS Transfer Duty (Tax): ${formatCurrency(result.transferDuty)}`,
    `Transfer Attorney Fees (+ 15% VAT): ${formatCurrency(result.transferAttorneyFee + result.transferAttorneyVat)}`,
    `Deeds Office Property Registration: ${formatCurrency(result.transferDeedsOfficeFee)}`,
  ];

  if (result.isFinancedByBond) {
    lines.push(`----------------------------------------`);
    lines.push(`Financed Mortgage Bond: ${formatCurrency(result.bondAmount)}`);
    lines.push(`Deposit Paid: ${formatCurrency(result.depositAmount)}`);
    lines.push(`Bond Attorney Fees (+ 15% VAT): ${formatCurrency(result.bondAttorneyFee + result.bondAttorneyVat)}`);
    lines.push(`Deeds Office Bond Registration: ${formatCurrency(result.bondDeedsOfficeFee)}`);
    lines.push(`Bank Initiation Fee: ${formatCurrency(result.bankInitiationFee)}`);
  }

  lines.push(`----------------------------------------`);
  lines.push(`👉 Total Transaction Fees & Taxes: ${formatCurrency(result.totalFeesAndTaxes)}`);
  lines.push(`👉 Upfront Cash Required (Deposit + Fees): ${formatCurrency(result.upfrontCashRequired)}`);
  lines.push(`🎯 Total Overall Property Outflow: ${formatCurrency(result.totalPropertyOutflow)}`);
  lines.push(`Calculated via FinalPrice: ${window.location.origin}`);

  return lines.join('\n');
}

export const PropertyReceiptBreakdown: React.FC<PropertyReceiptBreakdownProps> = ({
  result,
  onFinanceBond,
  onSaveToHistory,
}) => {
  const [copiedBreakdown, setCopiedBreakdown] = useState(false);
  const [copiedShareUrl, setCopiedShareUrl] = useState(false);

  const handleCopyBreakdown = async () => {
    const text = formatPropertyQuoteText(result);
    const success = await copyTextToClipboard(text);
    if (success) {
      setCopiedBreakdown(true);
      setTimeout(() => setCopiedBreakdown(false), 2000);
    }
  };

  const handleCopyShareUrl = async () => {
    const currentUrl = new URL(window.location.href);
    currentUrl.searchParams.set('mode', 'property');
    currentUrl.searchParams.set('amount', result.purchasePrice.toString());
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
        {/* Header & Tag */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-5">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-white">Total Property Cost</h2>
            <p className="text-xs text-slate-400 mt-0.5">South African Transfer & Bond Costs</p>
          </div>
          <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            {formatCurrency(result.totalFeesAndTaxes)} total fees
          </span>
        </div>

        {/* Big Total Hero */}
        <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-4 sm:p-5 mb-5 text-center">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 block mb-1">
            Total Overall Property Outflow
          </span>
          <div className="font-mono text-3xl sm:text-4xl font-black text-emerald-400 tracking-tight tabular-nums">
            {formatCurrency(result.totalPropertyOutflow)}
          </div>
          <div className="text-xs text-slate-400 mt-2">
            Price: {formatCurrency(result.purchasePrice)} + Fees & Taxes: {formatCurrency(result.totalFeesAndTaxes)}
          </div>
        </div>

        {/* Upfront Cash Needed Highlight Card */}
        <div className="p-3.5 rounded-2xl bg-teal-950/30 border border-teal-500/30 mb-6 flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-teal-300 block">Upfront Cash Required</span>
            <span className="text-[11px] text-slate-400">
              {result.isFinancedByBond ? 'Deposit + Transfer Fees + Bond Fees' : 'Full Purchase Price + Transfer Fees'}
            </span>
          </div>
          <div className="font-mono text-lg sm:text-xl font-extrabold text-teal-400 tabular-nums">
            {formatCurrency(result.upfrontCashRequired)}
          </div>
        </div>

        {/* Itemized Receipt Table */}
        <div className="space-y-3 mb-6">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 px-1">
            Itemized Cost Schedule
          </div>
          <div className="divide-y divide-slate-800/80 rounded-2xl bg-slate-950/40 border border-slate-800/80 p-3 sm:p-4">
            {result.breakdownItems.map((item) => (
              <PropertyItemRow key={item.id} item={item} />
            ))}
          </div>
        </div>
      </div>

      {/* Action Buttons & Disclaimer */}
      <div className="space-y-4 pt-4 border-t border-slate-800">
        {result.isFinancedByBond && result.bondAmount > 0 && (
          <button
            onClick={() => onFinanceBond(result.bondAmount)}
            className="w-full flex items-center justify-center space-x-2 px-4 py-2.5 rounded-xl bg-teal-500/10 hover:bg-teal-500/20 text-teal-400 border border-teal-500/30 text-xs sm:text-sm font-bold transition-all cursor-pointer shadow-sm hover:shadow-teal-500/10"
          >
            <Landmark className="w-4 h-4" />
            <span>Calculate Monthly Bond Repayment ({formatCurrency(result.bondAmount)})</span>
          </button>
        )}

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
            Transfer duty rates reflect latest SARS statutory brackets. Attorney conveyancing tariffs reflect Law Society of SA recommended guidelines.
          </span>
        </div>
      </div>
    </div>
  );
};

interface PropertyItemRowProps {
  item: PropertyFeeLineItem;
}

const PropertyItemRow: React.FC<PropertyItemRowProps> = ({ item }) => {
  const isDuty = item.id === 'transfer_duty';
  const isTaxFree = isDuty && item.totalWithVat === 0;

  return (
    <div className="flex items-center justify-between py-2.5 first:pt-0 last:pb-0">
      <div className="pr-2">
        <div className="flex items-center space-x-2">
          <span className="text-xs sm:text-sm font-medium text-slate-200">{item.name}</span>
          {isTaxFree && (
            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              Tax-Free
            </span>
          )}
        </div>
        <p className="text-[11px] text-slate-400 mt-0.5">{item.description}</p>
      </div>

      <div className="font-mono text-xs sm:text-sm font-bold tracking-tight text-right shrink-0 tabular-nums">
        <span className={isDuty && item.totalWithVat > 0 ? 'text-amber-400' : 'text-slate-200'}>
          {formatCurrency(item.totalWithVat)}
        </span>
      </div>
    </div>
  );
};

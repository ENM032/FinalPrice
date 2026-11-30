import React from 'react';
import { Plus, Users } from 'lucide-react';
import { formatCurrency, sanitizeNumericInput } from '../../utils/currency';
import type { SalaryCalculationInput, SalaryPeriod, AgeCategory } from '../../types/salary';

interface SalaryCalculatorCardProps {
  input: SalaryCalculationInput;
  onChange: (updated: Partial<SalaryCalculationInput>) => void;
}

const MONTHLY_INCREMENTS = [1000, 5000, 10000, 25000];
const ANNUAL_INCREMENTS = [25000, 50000, 100000, 250000];
const PENSION_PRESETS = [0, 5, 7.5, 10, 15];

export const SalaryCalculatorCard: React.FC<SalaryCalculatorCardProps> = ({ input, onChange }) => {
  const isMonthly = input.period === 'monthly';

  const handlePeriodChange = (newPeriod: SalaryPeriod) => {
    if (newPeriod === input.period) return;
    const convertedGross = newPeriod === 'monthly' ? input.grossSalary / 12 : input.grossSalary * 12;
    onChange({ period: newPeriod, grossSalary: Math.round(convertedGross) });
  };

  const handleGrossChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    onChange({ grossSalary: sanitizeNumericInput(event.target.value) });
  };

  const handleIncrement = (amount: number) => {
    onChange({ grossSalary: input.grossSalary + amount });
  };

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 sm:p-7 shadow-xl space-y-6">
      {/* Period Toggle & Gross Input */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label htmlFor="gross-salary" className="text-sm font-semibold text-slate-200">
            {isMonthly ? 'Monthly Gross Remuneration' : 'Annual Cost to Company (CTC)'}
          </label>
          <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800">
            <button
              type="button"
              onClick={() => handlePeriodChange('monthly')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                isMonthly ? 'bg-emerald-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => handlePeriodChange('annual')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                !isMonthly ? 'bg-emerald-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Annual
            </button>
          </div>
        </div>

        <div className="relative flex items-center">
          <span className="absolute left-4 font-mono font-bold text-xl sm:text-2xl text-emerald-400 select-none">
            R
          </span>
          <input
            id="gross-salary"
            type="text"
            inputMode="decimal"
            value={input.grossSalary === 0 ? '' : input.grossSalary}
            onChange={handleGrossChange}
            placeholder={isMonthly ? 'e.g. 45000' : 'e.g. 540000'}
            className="w-full bg-slate-950 border-2 border-slate-700/80 hover:border-slate-600 focus:border-emerald-500 rounded-2xl py-3.5 pl-12 pr-4 text-xl sm:text-3xl font-mono font-bold text-white tracking-tight tabular-nums focus:outline-none transition-all placeholder:text-slate-600"
          />
        </div>

        {/* Quick Increment Chips */}
        <div className="flex flex-wrap gap-2 mt-3">
          {(isMonthly ? MONTHLY_INCREMENTS : ANNUAL_INCREMENTS).map((increment) => (
            <button
              key={increment}
              type="button"
              onClick={() => handleIncrement(increment)}
              className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700/80 text-xs font-semibold text-slate-300 hover:text-white border border-slate-700 transition-all cursor-pointer"
            >
              <Plus className="w-3 h-3 text-emerald-400" />
              <span>{formatCurrency(increment, 'R', 0)}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Age Category / Tax Rebate */}
      <AgeSelectorSection
        ageCategory={input.ageCategory}
        onChange={(cat) => onChange({ ageCategory: cat })}
      />

      {/* Pension / Provident Fund (s11F) */}
      <PensionSection
        contribution={input.pensionFundContribution}
        isPercentage={input.isPensionPercentage}
        onContributionChange={(val) => onChange({ pensionFundContribution: val })}
        onTogglePercentage={(isPct) => onChange({ isPensionPercentage: isPct })}
      />

      {/* Medical Aid & Dependants (s6A) */}
      <MedicalAidSection
        hasMedicalAid={input.hasMedicalAid}
        members={input.medicalAidMembers}
        monthlyContribution={input.medicalAidContribution}
        onToggle={(checked) => onChange({ hasMedicalAid: checked, medicalAidMembers: checked ? 1 : 0 })}
        onMembersChange={(members) => onChange({ medicalAidMembers: members })}
        onContributionChange={(contrib) => onChange({ medicalAidContribution: contrib })}
      />
    </div>
  );
};

interface AgeSelectorSectionProps {
  ageCategory: AgeCategory;
  onChange: (category: AgeCategory) => void;
}

const AgeSelectorSection: React.FC<AgeSelectorSectionProps> = ({ ageCategory, onChange }) => {
  return (
    <div className="pt-4 border-t border-slate-800 space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-xs sm:text-sm font-semibold text-slate-200">Age Category (Tax Rebate)</label>
        <span className="text-[11px] text-slate-400">
          {ageCategory === 'under_65' ? 'Primary Rebate (R17,235)' : 'Includes Senior Rebates'}
        </span>
      </div>
      <div className="grid grid-cols-3 gap-2">
        <button
          type="button"
          onClick={() => onChange('under_65')}
          className={`py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
            ageCategory === 'under_65'
              ? 'border-emerald-500 bg-emerald-500/10 text-emerald-400'
              : 'border-slate-800 bg-slate-950/40 text-slate-400 hover:border-slate-700'
          }`}
        >
          Under 65
        </button>
        <button
          type="button"
          onClick={() => onChange('65_to_74')}
          className={`py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
            ageCategory === '65_to_74'
              ? 'border-emerald-500 bg-emerald-500/10 text-emerald-400'
              : 'border-slate-800 bg-slate-950/40 text-slate-400 hover:border-slate-700'
          }`}
        >
          65 to 74
        </button>
        <button
          type="button"
          onClick={() => onChange('75_plus')}
          className={`py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
            ageCategory === '75_plus'
              ? 'border-emerald-500 bg-emerald-500/10 text-emerald-400'
              : 'border-slate-800 bg-slate-950/40 text-slate-400 hover:border-slate-700'
          }`}
        >
          75+
        </button>
      </div>
    </div>
  );
};

interface PensionSectionProps {
  contribution: number;
  isPercentage: boolean;
  onContributionChange: (val: number) => void;
  onTogglePercentage: (isPct: boolean) => void;
}

const PensionSection: React.FC<PensionSectionProps> = ({
  contribution,
  isPercentage,
  onContributionChange,
  onTogglePercentage,
}) => {
  return (
    <div className="pt-4 border-t border-slate-800 space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <label className="text-xs sm:text-sm font-semibold text-slate-200">
            Pension / Provident / RA Contribution
          </label>
          <p className="text-[11px] text-slate-400">Pre-tax s11F deduction (up to 27.5% or R350k/year)</p>
        </div>
        <div className="flex items-center space-x-1 bg-slate-950 p-0.5 rounded-lg border border-slate-800 text-[11px] font-bold">
          <button
            type="button"
            onClick={() => onTogglePercentage(true)}
            className={`px-2 py-0.5 rounded ${isPercentage ? 'bg-emerald-500 text-slate-950' : 'text-slate-400'}`}
          >
            %
          </button>
          <button
            type="button"
            onClick={() => onTogglePercentage(false)}
            className={`px-2 py-0.5 rounded ${!isPercentage ? 'bg-emerald-500 text-slate-950' : 'text-slate-400'}`}
          >
            Rand
          </button>
        </div>
      </div>

      {isPercentage ? (
        <div className="grid grid-cols-5 gap-1.5">
          {PENSION_PRESETS.map((pct) => (
            <button
              key={pct}
              type="button"
              onClick={() => onContributionChange(pct)}
              className={`py-1.5 rounded-lg text-center text-xs font-semibold border transition-all cursor-pointer ${
                contribution === pct
                  ? 'border-emerald-500 bg-emerald-500/10 text-emerald-400'
                  : 'border-slate-800 bg-slate-950/40 text-slate-400 hover:border-slate-700'
              }`}
            >
              {pct}%
            </button>
          ))}
        </div>
      ) : (
        <input
          type="text"
          inputMode="decimal"
          value={contribution === 0 ? '' : contribution}
          onChange={(e) => onContributionChange(sanitizeNumericInput(e.target.value))}
          placeholder="Monthly pension contribution (e.g. 3500)"
          className="w-full bg-slate-950 border border-slate-700 focus:border-emerald-500 rounded-xl py-2 px-3 text-xs font-mono font-medium text-slate-200 focus:outline-none"
        />
      )}
    </div>
  );
};

interface MedicalAidSectionProps {
  hasMedicalAid: boolean;
  members: number;
  monthlyContribution: number;
  onToggle: (checked: boolean) => void;
  onMembersChange: (members: number) => void;
  onContributionChange: (contrib: number) => void;
}

const MedicalAidSection: React.FC<MedicalAidSectionProps> = ({
  hasMedicalAid,
  members,
  monthlyContribution,
  onToggle,
  onMembersChange,
  onContributionChange,
}) => {
  return (
    <div className="pt-4 border-t border-slate-800 space-y-3">
      <label className="flex items-start justify-between p-3 rounded-xl bg-slate-950/60 border border-slate-800 cursor-pointer">
        <div>
          <span className="text-xs sm:text-sm font-semibold text-slate-200 block">
            Medical Scheme (Medical Aid)
          </span>
          <span className="text-[11px] text-slate-400">
            Grants Section 6A Medical Scheme Fees Tax Credits directly reducing your PAYE.
          </span>
        </div>
        <input
          type="checkbox"
          checked={hasMedicalAid}
          onChange={(e) => onToggle(e.target.checked)}
          className="mt-0.5 w-4 h-4 rounded border-slate-600 text-emerald-500 focus:ring-emerald-500 bg-slate-800 cursor-pointer"
        />
      </label>

      {hasMedicalAid && (
        <div className="p-3.5 rounded-2xl bg-slate-950/40 border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-300 flex items-center space-x-1.5">
              <Users className="w-3.5 h-3.5 text-emerald-400" />
              <span>Covered Lives (Member + Dependants)</span>
            </span>
            <div className="flex items-center space-x-2">
              <button
                type="button"
                onClick={() => onMembersChange(Math.max(1, members - 1))}
                className="w-6 h-6 rounded-lg bg-slate-800 text-slate-200 font-bold text-xs"
              >
                -
              </button>
              <span className="font-mono text-xs font-bold text-white px-1.5">{members}</span>
              <button
                type="button"
                onClick={() => onMembersChange(members + 1)}
                className="w-6 h-6 rounded-lg bg-slate-800 text-slate-200 font-bold text-xs"
              >
                +
              </button>
            </div>
          </div>

          <div>
            <label className="text-[11px] text-slate-400 block mb-1">
              Monthly Medical Aid Contribution (Optional)
            </label>
            <input
              type="text"
              inputMode="decimal"
              value={monthlyContribution === 0 ? '' : monthlyContribution}
              onChange={(e) => onContributionChange(sanitizeNumericInput(e.target.value))}
              placeholder="e.g. 4200"
              className="w-full bg-slate-900 border border-slate-700 focus:border-emerald-500 rounded-xl py-1.5 px-3 text-xs font-mono font-medium text-slate-200 focus:outline-none"
            />
          </div>
        </div>
      )}
    </div>
  );
};

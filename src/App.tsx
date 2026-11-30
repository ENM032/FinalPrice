import React, { useState, useEffect, useMemo } from 'react';
import { PLATFORMS_CONFIG } from './config/platforms';
import { FINANCE_PRESETS } from './config/financePresets';
import { calculateFinalPrice } from './services/calculationEngine';
import { calculateFinance } from './services/financeEngine';
import { calculatePropertyCosts } from './services/propertyEngine';
import { calculateSalary } from './services/salaryEngine';
import {
  loadFeeOverrides,
  saveFeeOverrides,
  clearPlatformFeeOverrides,
  loadSavedPlatformId,
  saveActivePlatformId,
} from './utils/storage';
import { parseSharedUrlParams } from './utils/share';
import { formatCurrency } from './utils/currency';
import { useCalculationHistory } from './hooks/useCalculationHistory';
import { Navbar, type AppMode } from './components/Navbar';
import { PlatformSelector } from './components/PlatformSelector';
import { CalculatorInputCard } from './components/CalculatorInputCard';
import { ReceiptBreakdown } from './components/ReceiptBreakdown';
import { RateCustomizerModal } from './components/RateCustomizerModal';
import { ReverseBudgetModal } from './components/ReverseBudgetModal';
import { FinanceAssetSelector } from './components/Finance/FinanceAssetSelector';
import { FinanceInputCard } from './components/Finance/FinanceInputCard';
import { FinanceSummaryCard } from './components/Finance/FinanceSummaryCard';
import { AmortizationScheduleModal } from './components/Finance/AmortizationScheduleModal';
import { PropertyCalculatorCard } from './components/Property/PropertyCalculatorCard';
import { PropertyReceiptBreakdown } from './components/Property/PropertyReceiptBreakdown';
import { SalaryCalculatorCard } from './components/Salary/SalaryCalculatorCard';
import { SalaryReceiptBreakdown } from './components/Salary/SalaryReceiptBreakdown';
import { HistoryDrawer } from './components/History/HistoryDrawer';
import { MobileStickyBar } from './components/MobileStickyBar';
import { Footer } from './components/Footer';
import type { PlatformConfig } from './types/platform';
import type { FinanceAssetCategory, FinanceCalculationInput, FinancePresetConfig } from './types/finance';
import type { PropertyCalculationInput } from './types/property';
import type { SalaryCalculationInput } from './types/salary';
import type { CalculationHistoryItem } from './types/history';

function createInitialFinanceInput(preset: FinancePresetConfig, initialPrice?: number): FinanceCalculationInput {
  const price = initialPrice ?? preset.defaultPrice;
  return {
    purchasePrice: price,
    depositAmount: 0,
    annualInterestRate: preset.defaultRate,
    loanTermMonths: preset.defaultMonths,
    balloonPercentage: 0,
    initiationFee: preset.defaultInitiationFee,
    monthlyServiceFee: preset.defaultMonthlyServiceFee,
    capitalizeInitiationFee: false,
  };
}

export const App: React.FC = () => {
  const [appMode, setAppMode] = useState<AppMode>(() => {
    const urlParams = parseSharedUrlParams();
    return urlParams.mode || 'platform_fees';
  });

  // History Hook
  const {
    historyItems,
    loading: historyLoading,
    filter: historyFilter,
    setFilter: setHistoryFilter,
    saveCalculation,
    toggleFavorite,
    removeItem,
    removeAll,
    exportDatabase,
    importDatabase,
  } = useCalculationHistory();
  const [isHistoryDrawerOpen, setIsHistoryDrawerOpen] = useState<boolean>(false);

  // Platform Fees State
  const [platformId, setPlatformId] = useState<string>(() => {
    const urlParams = parseSharedUrlParams();
    if (urlParams.platformId && PLATFORMS_CONFIG.some((p) => p.id === urlParams.platformId)) {
      return urlParams.platformId;
    }
    return loadSavedPlatformId('aucor');
  });

  const activePlatform: PlatformConfig = useMemo(() => {
    return PLATFORMS_CONFIG.find((p) => p.id === platformId) || PLATFORMS_CONFIG[0];
  }, [platformId]);

  const [baseAmount, setBaseAmount] = useState<number>(() => {
    const urlParams = parseSharedUrlParams();
    if (urlParams.amount !== undefined && urlParams.amount >= 0) {
      return urlParams.amount;
    }
    return activePlatform.primaryInput.defaultValue;
  });

  const [secondaryAmounts, setSecondaryAmounts] = useState<Record<string, number>>(() => {
    const initialSecondary: Record<string, number> = {};
    activePlatform.secondaryInputs?.forEach((input) => {
      initialSecondary[input.id] = input.defaultValue;
    });
    return initialSecondary;
  });

  const [allOverrides, setAllOverrides] = useState<Record<string, Record<string, number>>>(loadFeeOverrides);
  const [disabledRuleIds, setDisabledRuleIds] = useState<string[]>([]);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [isBudgetOpen, setIsBudgetOpen] = useState<boolean>(false);

  // Property Purchase Calculator State
  const [propertyInput, setPropertyInput] = useState<PropertyCalculationInput>(() => {
    const urlParams = parseSharedUrlParams();
    const initialPrice = urlParams.amount && urlParams.amount >= 100000 ? urlParams.amount : 1500000;
    const initialDeposit = Math.round(initialPrice * 0.1);
    return {
      purchasePrice: initialPrice,
      isPurchasedFromDeveloper: false,
      isFinancedByBond: true,
      depositAmount: initialDeposit,
      bondAmount: Math.max(0, initialPrice - initialDeposit),
      includeSundries: true,
    };
  });

  // Salary Calculator State
  const [salaryInput, setSalaryInput] = useState<SalaryCalculationInput>(() => {
    const urlParams = parseSharedUrlParams();
    const initialSalary = urlParams.amount && urlParams.mode === 'salary' ? urlParams.amount : 45000;
    return {
      period: 'monthly',
      grossSalary: initialSalary,
      ageCategory: 'under_65',
      pensionFundContribution: 7.5,
      isPensionPercentage: true,
      hasMedicalAid: true,
      medicalAidMembers: 1,
      medicalAidContribution: 3200,
      otherPreTaxDeductions: 0,
      otherPostTaxDeductions: 0,
    };
  });

  // Finance Calculator State
  const [financeCategory, setFinanceCategory] = useState<FinanceAssetCategory>('vehicle');
  const activeFinancePreset = useMemo(() => {
    return FINANCE_PRESETS.find((p) => p.id === financeCategory) || FINANCE_PRESETS[0];
  }, [financeCategory]);

  const [financeInput, setFinanceInput] = useState<FinanceCalculationInput>(() =>
    createInitialFinanceInput(activeFinancePreset)
  );
  const [isScheduleOpen, setIsScheduleOpen] = useState<boolean>(false);

  const currentPlatformOverrides = useMemo(() => {
    return allOverrides[activePlatform.id] || {};
  }, [allOverrides, activePlatform.id]);

  const hasCustomOverrides = useMemo(() => {
    return Object.keys(currentPlatformOverrides).length > 0;
  }, [currentPlatformOverrides]);

  const handlePlatformChange = (newPlatformId: string) => {
    const targetPlatform = PLATFORMS_CONFIG.find((p) => p.id === newPlatformId);
    if (!targetPlatform) return;

    setPlatformId(newPlatformId);
    setBaseAmount(targetPlatform.primaryInput.defaultValue);
    const newSecondary: Record<string, number> = {};
    targetPlatform.secondaryInputs?.forEach((input) => {
      newSecondary[input.id] = input.defaultValue;
    });
    setSecondaryAmounts(newSecondary);
    setDisabledRuleIds([]);
    saveActivePlatformId(newPlatformId);
  };

  const handleFinanceCategoryChange = (newCategory: FinanceAssetCategory) => {
    const targetPreset = FINANCE_PRESETS.find((p) => p.id === newCategory) || FINANCE_PRESETS[0];
    setFinanceCategory(newCategory);
    setFinanceInput(createInitialFinanceInput(targetPreset));
  };

  const handleFinanceAmount = (amountToFinance: number) => {
    const targetCategory: FinanceAssetCategory = activePlatform.id === 'aucor' ? 'vehicle' : 'item';
    const targetPreset = FINANCE_PRESETS.find((p) => p.id === targetCategory) || FINANCE_PRESETS[0];
    setFinanceCategory(targetCategory);
    setFinanceInput(createInitialFinanceInput(targetPreset, amountToFinance));
    setAppMode('finance');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFinanceBond = (bondAmountToFinance: number) => {
    const homePreset = FINANCE_PRESETS.find((p) => p.id === 'home') || FINANCE_PRESETS[1];
    setFinanceCategory('home');
    setFinanceInput(createInitialFinanceInput(homePreset, bondAmountToFinance));
    setAppMode('finance');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFinanceFromSalary = (netMonthlySalary: number) => {
    const affordableVehiclePrice = Math.round(netMonthlySalary * 0.3 * 45);
    const vehiclePreset = FINANCE_PRESETS.find((p) => p.id === 'vehicle') || FINANCE_PRESETS[0];
    setFinanceCategory('vehicle');
    setFinanceInput(createInitialFinanceInput(vehiclePreset, affordableVehiclePrice));
    setAppMode('finance');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const calculationResult = useMemo(() => {
    return calculateFinalPrice({
      platform: activePlatform,
      baseAmount,
      secondaryAmounts,
      activeRuleOverrides: currentPlatformOverrides,
      disabledRuleIds,
    });
  }, [activePlatform, baseAmount, secondaryAmounts, currentPlatformOverrides, disabledRuleIds]);

  const propertyResult = useMemo(() => {
    return calculatePropertyCosts(propertyInput);
  }, [propertyInput]);

  const salaryResult = useMemo(() => {
    return calculateSalary(salaryInput);
  }, [salaryInput]);

  const financeResult = useMemo(() => {
    return calculateFinance(financeInput);
  }, [financeInput]);

  // Save to SQLite Handlers
  const handleSavePlatformCalc = () => {
    saveCalculation({
      mode: 'platform_fees',
      subCategory: activePlatform.name,
      title: `${activePlatform.name} - ${formatCurrency(calculationResult.totalFinalPrice, activePlatform.currencySymbol)}`,
      primaryAmount: calculationResult.totalFinalPrice,
      currency: activePlatform.currencySymbol,
      inputs: { platformId, baseAmount, secondaryAmounts, disabledRuleIds },
      results: { totalFinalPrice: calculationResult.totalFinalPrice, effectiveFeePercentage: calculationResult.effectiveFeePercentage },
      notes: `Base: ${formatCurrency(calculationResult.baseAmount, activePlatform.currencySymbol)}, Total markup: +${calculationResult.effectiveFeePercentage.toFixed(1)}%`,
    });
  };

  const handleSavePropertyCalc = () => {
    saveCalculation({
      mode: 'property',
      subCategory: 'Property Purchase',
      title: `Property - ${formatCurrency(propertyResult.purchasePrice)}`,
      primaryAmount: propertyResult.totalPropertyOutflow,
      currency: 'ZAR',
      inputs: propertyInput,
      results: { totalPropertyOutflow: propertyResult.totalPropertyOutflow, upfrontCashRequired: propertyResult.upfrontCashRequired, transferDuty: propertyResult.transferDuty },
      notes: `Upfront cash: ${formatCurrency(propertyResult.upfrontCashRequired)}, Transfer duty: ${formatCurrency(propertyResult.transferDuty)}`,
    });
  };

  const handleSaveSalaryCalc = () => {
    saveCalculation({
      mode: 'salary',
      subCategory: 'Salary & Tax',
      title: `Take-Home - Gross ${formatCurrency(salaryInput.grossSalary)}`,
      primaryAmount: salaryResult.netSalaryMonthly,
      currency: 'ZAR',
      inputs: salaryInput,
      results: { netSalaryMonthly: salaryResult.netSalaryMonthly, netSalaryAnnual: salaryResult.netSalaryAnnual, totalDeductionsMonthly: salaryResult.totalDeductionsMonthly },
      notes: `PAYE: ${formatCurrency(salaryResult.payeTaxMonthly)}/mo, Effective tax: ${salaryResult.effectiveTaxRate.toFixed(1)}%`,
    });
  };

  const handleSaveFinanceCalc = () => {
    saveCalculation({
      mode: 'finance',
      subCategory: activeFinancePreset.name,
      title: `${activeFinancePreset.name} - ${formatCurrency(financeResult.totalMonthlyPayment)}/mo`,
      primaryAmount: financeResult.totalMonthlyPayment,
      currency: 'ZAR',
      inputs: { financeCategory, financeInput },
      results: { totalMonthlyPayment: financeResult.totalMonthlyPayment, totalOverallOutflow: financeResult.totalOverallOutflow, totalInterestPaid: financeResult.totalInterestPaid },
      notes: `${financeInput.loanTermMonths}mo @ ${financeInput.annualInterestRate}%, Deposit: ${formatCurrency(financeInput.depositAmount)}`,
    });
  };

  const restorePlatformState = (inputs: Record<string, unknown>) => {
    if (typeof inputs.platformId === 'string') setPlatformId(inputs.platformId);
    if (typeof inputs.baseAmount === 'number') setBaseAmount(inputs.baseAmount);
    if (inputs.secondaryAmounts && typeof inputs.secondaryAmounts === 'object') {
      setSecondaryAmounts(inputs.secondaryAmounts as Record<string, number>);
    }
    if (Array.isArray(inputs.disabledRuleIds)) {
      setDisabledRuleIds(inputs.disabledRuleIds as string[]);
    }
    setAppMode('platform_fees');
  };

  const restoreFinanceState = (inputs: Record<string, unknown>) => {
    if (typeof inputs.financeCategory === 'string') {
      setFinanceCategory(inputs.financeCategory as FinanceAssetCategory);
    }
    if (inputs.financeInput && typeof inputs.financeInput === 'object') {
      setFinanceInput(inputs.financeInput as FinanceCalculationInput);
    }
    setAppMode('finance');
  };

  const handleRestoreCalculation = (item: CalculationHistoryItem) => {
    try {
      const inputs = JSON.parse(item.inputsJson);
      if (item.mode === 'platform_fees') {
        restorePlatformState(inputs);
      } else if (item.mode === 'property') {
        setPropertyInput(inputs);
        setAppMode('property');
      } else if (item.mode === 'salary') {
        setSalaryInput(inputs);
        setAppMode('salary');
      } else if (item.mode === 'finance') {
        restoreFinanceState(inputs);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      // Graceful fallback if JSON was corrupted
    }
  };

  const mobileStickyData = useMemo(() => {
    if (appMode === 'platform_fees') {
      return { label: 'Final Total Price', amount: calculationResult.totalFinalPrice };
    }
    if (appMode === 'property') {
      return { label: 'Total Property Outflow', amount: propertyResult.totalPropertyOutflow };
    }
    if (appMode === 'salary') {
      return { label: 'Net Take-Home Pay', amount: salaryResult.netSalaryMonthly, periodLabel: '/mo' };
    }
    return { label: 'Monthly Installment', amount: financeResult.totalMonthlyPayment, periodLabel: '/mo' };
  }, [
    appMode,
    calculationResult.totalFinalPrice,
    propertyResult.totalPropertyOutflow,
    salaryResult.netSalaryMonthly,
    financeResult.totalMonthlyPayment,
  ]);

  const handleScrollToReceipt = () => {
    document.getElementById('receipt-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    try {
      const currentUrl = new URL(window.location.href);
      currentUrl.searchParams.set('mode', appMode);
      if (appMode === 'platform_fees') {
        currentUrl.searchParams.set('platform', platformId);
        currentUrl.searchParams.set('amount', baseAmount.toString());
      } else if (appMode === 'property') {
        currentUrl.searchParams.set('amount', propertyInput.purchasePrice.toString());
      } else if (appMode === 'salary') {
        currentUrl.searchParams.set('amount', salaryInput.grossSalary.toString());
      }
      window.history.replaceState({}, '', currentUrl.toString());
    } catch {
      // Graceful fallback
    }
  }, [appMode, platformId, baseAmount, propertyInput.purchasePrice, salaryInput.grossSalary]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between selection:bg-emerald-500 selection:text-white">
      <div>
        <Navbar
          appMode={appMode}
          hasCustomOverrides={hasCustomOverrides}
          onToggleAppMode={setAppMode}
          onOpenSettings={() => setIsSettingsOpen(true)}
          onOpenTargetBudget={() => setIsBudgetOpen(true)}
          onOpenHistory={() => setIsHistoryDrawerOpen(true)}
          onResetRates={() => {
            clearPlatformFeeOverrides(activePlatform.id);
            const updated = { ...allOverrides };
            delete updated[activePlatform.id];
            setAllOverrides(updated);
          }}
        />

        <main className="max-w-6xl 2xl:max-w-7xl 3xl:max-w-[1600px] mx-auto px-3 sm:px-6 3xl:px-8 pt-4 sm:pt-8 pb-24 lg:pb-12 space-y-5 sm:space-y-8 2xl:space-y-10">
          {appMode === 'platform_fees' && (
            <PlatformFeesSection
              platforms={PLATFORMS_CONFIG}
              activePlatform={activePlatform}
              baseAmount={baseAmount}
              secondaryAmounts={secondaryAmounts}
              disabledRuleIds={disabledRuleIds}
              calculationResult={calculationResult}
              onPlatformChange={handlePlatformChange}
              onBaseAmountChange={setBaseAmount}
              onSecondaryAmountChange={(key, val) => setSecondaryAmounts((prev) => ({ ...prev, [key]: val }))}
              onToggleRule={(ruleId) =>
                setDisabledRuleIds((prev) =>
                  prev.includes(ruleId) ? prev.filter((id) => id !== ruleId) : [...prev, ruleId]
                )
              }
              onFinanceAmount={handleFinanceAmount}
              onSaveToHistory={handleSavePlatformCalc}
            />
          )}

          {appMode === 'property' && (
            <PropertyViewSection
              propertyInput={propertyInput}
              propertyResult={propertyResult}
              onChangeProperty={(updated) => setPropertyInput((prev) => ({ ...prev, ...updated }))}
              onFinanceBond={handleFinanceBond}
              onSaveToHistory={handleSavePropertyCalc}
            />
          )}

          {appMode === 'salary' && (
            <SalaryViewSection
              salaryInput={salaryInput}
              salaryResult={salaryResult}
              onChangeSalary={(updated) => setSalaryInput((prev) => ({ ...prev, ...updated }))}
              onFinanceFromSalary={handleFinanceFromSalary}
              onSaveToHistory={handleSaveSalaryCalc}
            />
          )}

          {appMode === 'finance' && (
            <FinanceViewSection
              preset={activeFinancePreset}
              financeInput={financeInput}
              financeResult={financeResult}
              onSelectCategory={handleFinanceCategoryChange}
              onInputChange={(updated) => setFinanceInput((prev) => ({ ...prev, ...updated }))}
              onOpenSchedule={() => setIsScheduleOpen(true)}
              onSaveToHistory={handleSaveFinanceCalc}
            />
          )}
        </main>
      </div>

      <Footer />

      {/* Mobile Sticky Bottom Summary Bar */}
      <MobileStickyBar
        label={mobileStickyData.label}
        amount={mobileStickyData.amount}
        periodLabel={mobileStickyData.periodLabel}
        onScrollToReceipt={handleScrollToReceipt}
      />

      {/* Slide-over / Modals */}
      <RateCustomizerModal
        isOpen={isSettingsOpen}
        platform={activePlatform}
        currentOverrides={currentPlatformOverrides}
        onClose={() => setIsSettingsOpen(false)}
        onSaveOverrides={(newOverrides) => {
          const updated = { ...allOverrides, [activePlatform.id]: newOverrides };
          setAllOverrides(updated);
          saveFeeOverrides(updated);
        }}
        onResetPlatformDefaults={() => {
          clearPlatformFeeOverrides(activePlatform.id);
          const updated = { ...allOverrides };
          delete updated[activePlatform.id];
          setAllOverrides(updated);
        }}
      />

      <ReverseBudgetModal
        isOpen={isBudgetOpen}
        platform={activePlatform}
        secondaryAmounts={secondaryAmounts}
        activeRuleOverrides={currentPlatformOverrides}
        disabledRuleIds={disabledRuleIds}
        onClose={() => setIsBudgetOpen(false)}
        onApplyBid={setBaseAmount}
      />

      <AmortizationScheduleModal
        isOpen={isScheduleOpen}
        preset={activeFinancePreset}
        schedule={financeResult.yearlySchedule}
        onClose={() => setIsScheduleOpen(false)}
      />

      <HistoryDrawer
        isOpen={isHistoryDrawerOpen}
        historyItems={historyItems}
        loading={historyLoading}
        filter={historyFilter}
        onClose={() => setIsHistoryDrawerOpen(false)}
        onFilterChange={setHistoryFilter}
        onToggleFavorite={toggleFavorite}
        onDeleteItem={removeItem}
        onClearAll={removeAll}
        onExport={exportDatabase}
        onImport={importDatabase}
        onRestoreCalculation={handleRestoreCalculation}
      />
    </div>
  );
};

interface PlatformFeesSectionProps {
  platforms: PlatformConfig[];
  activePlatform: PlatformConfig;
  baseAmount: number;
  secondaryAmounts: Record<string, number>;
  disabledRuleIds: string[];
  calculationResult: ReturnType<typeof calculateFinalPrice>;
  onPlatformChange: (id: string) => void;
  onBaseAmountChange: (amount: number) => void;
  onSecondaryAmountChange: (key: string, val: number) => void;
  onToggleRule: (ruleId: string) => void;
  onFinanceAmount: (amount: number) => void;
  onSaveToHistory: () => void;
}

const PlatformFeesSection: React.FC<PlatformFeesSectionProps> = ({
  platforms,
  activePlatform,
  baseAmount,
  secondaryAmounts,
  disabledRuleIds,
  calculationResult,
  onPlatformChange,
  onBaseAmountChange,
  onSecondaryAmountChange,
  onToggleRule,
  onFinanceAmount,
  onSaveToHistory,
}) => {
  return (
    <>
      <div className="text-center max-w-2xl 2xl:max-w-3xl mx-auto space-y-2">
        <h1 className="text-xl sm:text-3xl md:text-4xl 2xl:text-5xl font-extrabold tracking-tight text-white">
          Calculate the <span className="text-emerald-400">Actual Price</span> You Pay
        </h1>
        <p className="text-xs sm:text-sm 2xl:text-base text-slate-400">
          Deconstruct buyer premiums, documentation charges, delivery logistics, and compound VAT with full transparency.
        </p>
      </div>

      <PlatformSelector
        platforms={platforms}
        activePlatformId={activePlatform.id}
        onSelectPlatform={onPlatformChange}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 2xl:gap-8 items-start">
        <div className="lg:col-span-7">
          <CalculatorInputCard
            platform={activePlatform}
            baseAmount={baseAmount}
            secondaryAmounts={secondaryAmounts}
            disabledRuleIds={disabledRuleIds}
            onBaseAmountChange={onBaseAmountChange}
            onSecondaryAmountChange={onSecondaryAmountChange}
            onToggleRule={onToggleRule}
          />
        </div>

        <div id="receipt-section" className="lg:col-span-5 sticky top-20 scroll-mt-24">
          <ReceiptBreakdown
            platform={activePlatform}
            result={calculationResult}
            onFinanceAmount={onFinanceAmount}
            onSaveToHistory={onSaveToHistory}
          />
        </div>
      </div>
    </>
  );
};

interface PropertyViewSectionProps {
  propertyInput: PropertyCalculationInput;
  propertyResult: ReturnType<typeof calculatePropertyCosts>;
  onChangeProperty: (updated: Partial<PropertyCalculationInput>) => void;
  onFinanceBond: (bondAmount: number) => void;
  onSaveToHistory: () => void;
}

const PropertyViewSection: React.FC<PropertyViewSectionProps> = ({
  propertyInput,
  propertyResult,
  onChangeProperty,
  onFinanceBond,
  onSaveToHistory,
}) => {
  return (
    <>
      <div className="text-center max-w-2xl 2xl:max-w-3xl mx-auto space-y-2">
        <h1 className="text-xl sm:text-3xl md:text-4xl 2xl:text-5xl font-extrabold tracking-tight text-white">
          Calculate Total <span className="text-emerald-400">Property Purchase Price</span>
        </h1>
        <p className="text-xs sm:text-sm 2xl:text-base text-slate-400">
          Asking price + SARS Transfer Duty + conveyancing attorney fees + Deeds Office registry + bond registration.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 2xl:gap-8 items-start">
        <div className="lg:col-span-7">
          <PropertyCalculatorCard input={propertyInput} onChange={onChangeProperty} />
        </div>

        <div id="receipt-section" className="lg:col-span-5 sticky top-20 scroll-mt-24">
          <PropertyReceiptBreakdown
            result={propertyResult}
            onFinanceBond={onFinanceBond}
            onSaveToHistory={onSaveToHistory}
          />
        </div>
      </div>
    </>
  );
};

interface SalaryViewSectionProps {
  salaryInput: SalaryCalculationInput;
  salaryResult: ReturnType<typeof calculateSalary>;
  onChangeSalary: (updated: Partial<SalaryCalculationInput>) => void;
  onFinanceFromSalary: (netSalary: number) => void;
  onSaveToHistory: () => void;
}

const SalaryViewSection: React.FC<SalaryViewSectionProps> = ({
  salaryInput,
  salaryResult,
  onChangeSalary,
  onFinanceFromSalary,
  onSaveToHistory,
}) => {
  return (
    <>
      <div className="text-center max-w-2xl 2xl:max-w-3xl mx-auto space-y-2">
        <h1 className="text-xl sm:text-3xl md:text-4xl 2xl:text-5xl font-extrabold tracking-tight text-white">
          Calculate After-Tax <span className="text-emerald-400">Take-Home Salary</span>
        </h1>
        <p className="text-xs sm:text-sm 2xl:text-base text-slate-400">
          SARS PAYE statutory income tax brackets + primary & senior rebates + UIF cap + pension tax savings + medical credits.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 2xl:gap-8 items-start">
        <div className="lg:col-span-7">
          <SalaryCalculatorCard input={salaryInput} onChange={onChangeSalary} />
        </div>

        <div id="receipt-section" className="lg:col-span-5 sticky top-20 scroll-mt-24">
          <SalaryReceiptBreakdown
            result={salaryResult}
            onFinanceFromSalary={onFinanceFromSalary}
            onSaveToHistory={onSaveToHistory}
          />
        </div>
      </div>
    </>
  );
};

interface FinanceViewSectionProps {
  preset: FinancePresetConfig;
  financeInput: FinanceCalculationInput;
  financeResult: ReturnType<typeof calculateFinance>;
  onSelectCategory: (cat: FinanceAssetCategory) => void;
  onInputChange: (updated: Partial<FinanceCalculationInput>) => void;
  onOpenSchedule: () => void;
  onSaveToHistory: () => void;
}

const FinanceViewSection: React.FC<FinanceViewSectionProps> = ({
  preset,
  financeInput,
  financeResult,
  onSelectCategory,
  onInputChange,
  onOpenSchedule,
  onSaveToHistory,
}) => {
  return (
    <>
      <div className="text-center max-w-2xl 2xl:max-w-3xl mx-auto space-y-2">
        <h1 className="text-xl sm:text-3xl md:text-4xl 2xl:text-5xl font-extrabold tracking-tight text-white">
          Calculate Monthly <span className="text-teal-400">Finance Installments</span>
        </h1>
        <p className="text-xs sm:text-sm 2xl:text-base text-slate-400">
          Accurate monthly repayments, deposits, interest rates, NCA bank fees, and optional residual balloons.
        </p>
      </div>

      <FinanceAssetSelector activeCategory={preset.id} onSelectCategory={onSelectCategory} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 2xl:gap-8 items-start">
        <div className="lg:col-span-7">
          <FinanceInputCard preset={preset} input={financeInput} onChange={onInputChange} />
        </div>

        <div id="receipt-section" className="lg:col-span-5 sticky top-20 scroll-mt-24">
          <FinanceSummaryCard
            preset={preset}
            result={financeResult}
            onOpenSchedule={onOpenSchedule}
            onSaveToHistory={onSaveToHistory}
          />
        </div>
      </div>
    </>
  );
};

export default App;

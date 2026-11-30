export type SalaryPeriod = 'monthly' | 'annual';
export type AgeCategory = 'under_65' | '65_to_74' | '75_plus';

export interface SalaryCalculationInput {
  period: SalaryPeriod;
  grossSalary: number;
  ageCategory: AgeCategory;
  pensionFundContribution: number;
  isPensionPercentage: boolean;
  hasMedicalAid: boolean;
  medicalAidMembers: number; // total covered lives (main member + dependants)
  medicalAidContribution: number;
  otherPreTaxDeductions: number;
  otherPostTaxDeductions: number;
}

export interface SalaryBreakdownItem {
  id: string;
  name: string;
  category: 'income' | 'pre_tax_deduction' | 'tax' | 'statutory' | 'post_tax_deduction' | 'take_home';
  monthlyAmount: number;
  annualAmount: number;
  percentageOfGross: number;
  description?: string;
}

export interface SalaryCalculationResult {
  period: SalaryPeriod;
  grossSalaryMonthly: number;
  grossSalaryAnnual: number;

  pensionDeductionMonthly: number;
  pensionDeductionAnnual: number;
  allowableRetirementDeductionAnnual: number;

  taxableIncomeMonthly: number;
  taxableIncomeAnnual: number;

  grossTaxBeforeRebatesAnnual: number;
  taxRebateAnnual: number;
  medicalTaxCreditsAnnual: number;
  payeTaxMonthly: number;
  payeTaxAnnual: number;

  uifMonthly: number;
  uifAnnual: number;

  totalDeductionsMonthly: number;
  totalDeductionsAnnual: number;

  netSalaryMonthly: number;
  netSalaryAnnual: number;

  effectiveTaxRate: number;
  marginalTaxRate: number;

  taxSavedByPensionMonthly: number;
  breakdownItems: SalaryBreakdownItem[];
}

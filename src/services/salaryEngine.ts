import type {
  AgeCategory,
  SalaryCalculationInput,
  SalaryCalculationResult,
  SalaryBreakdownItem,
} from '../types/salary';

const PRIMARY_REBATE = 17235;
const SECONDARY_REBATE = 9444; // Age 65 - 74
const TERTIARY_REBATE = 3145; // Age 75+

const UIF_MONTHLY_CEILING = 17712;
const UIF_RATE = 0.01;
const UIF_MAX_MONTHLY = UIF_MONTHLY_CEILING * UIF_RATE; // R177.12

const RETIREMENT_RATE_CAP = 0.275;
const RETIREMENT_ANNUAL_CAP = 350000;

const MEDICAL_CREDIT_MEMBER_1 = 364;
const MEDICAL_CREDIT_MEMBER_2 = 364;
const MEDICAL_CREDIT_ADDITIONAL = 246;

export function getSarsAnnualTaxRebate(ageCategory: AgeCategory): number {
  if (ageCategory === '75_plus') {
    return PRIMARY_REBATE + SECONDARY_REBATE + TERTIARY_REBATE;
  }
  if (ageCategory === '65_to_74') {
    return PRIMARY_REBATE + SECONDARY_REBATE;
  }
  return PRIMARY_REBATE;
}

export function calculateSarsGrossTax(taxableAnnual: number): { grossTax: number; marginalRate: number } {
  if (taxableAnnual <= 0) return { grossTax: 0, marginalRate: 0 };

  if (taxableAnnual <= 237100) {
    return { grossTax: taxableAnnual * 0.18, marginalRate: 18 };
  }
  if (taxableAnnual <= 370500) {
    return { grossTax: 42678 + (taxableAnnual - 237100) * 0.26, marginalRate: 26 };
  }
  if (taxableAnnual <= 512800) {
    return { grossTax: 77362 + (taxableAnnual - 370500) * 0.31, marginalRate: 31 };
  }
  if (taxableAnnual <= 673000) {
    return { grossTax: 121475 + (taxableAnnual - 512800) * 0.36, marginalRate: 36 };
  }
  if (taxableAnnual <= 857900) {
    return { grossTax: 179147 + (taxableAnnual - 673000) * 0.39, marginalRate: 39 };
  }
  if (taxableAnnual <= 1817000) {
    return { grossTax: 251258 + (taxableAnnual - 857900) * 0.41, marginalRate: 41 };
  }
  return { grossTax: 644489 + (taxableAnnual - 1817000) * 0.45, marginalRate: 45 };
}

export function calculateMedicalSchemeTaxCreditsAnnual(totalMembers: number): number {
  if (totalMembers <= 0) return 0;
  if (totalMembers === 1) return MEDICAL_CREDIT_MEMBER_1 * 12;
  if (totalMembers === 2) return (MEDICAL_CREDIT_MEMBER_1 + MEDICAL_CREDIT_MEMBER_2) * 12;

  const additionalMembers = totalMembers - 2;
  const monthlyTotal = MEDICAL_CREDIT_MEMBER_1 + MEDICAL_CREDIT_MEMBER_2 + additionalMembers * MEDICAL_CREDIT_ADDITIONAL;
  return monthlyTotal * 12;
}

export function calculateUifMonthly(grossMonthly: number): number {
  if (grossMonthly <= 0) return 0;
  const insurableRemuneration = Math.min(grossMonthly, UIF_MONTHLY_CEILING);
  return Math.min(insurableRemuneration * UIF_RATE, UIF_MAX_MONTHLY);
}

function resolvePensionAnnual(grossAnnual: number, input: SalaryCalculationInput): number {
  const isPercent = input.isPensionPercentage;
  const rawContribution = input.pensionFundContribution;
  const annualAmount = isPercent ? grossAnnual * (rawContribution / 100) : rawContribution * 12;
  const allowableCap = Math.min(grossAnnual * RETIREMENT_RATE_CAP, RETIREMENT_ANNUAL_CAP);
  return Math.min(annualAmount, allowableCap);
}

function buildSalaryBreakdownItems(
  grossMonthly: number,
  grossAnnual: number,
  pensionMonthly: number,
  pensionAnnual: number,
  payeMonthly: number,
  payeAnnual: number,
  uifMonthly: number,
  uifAnnual: number,
  otherDeductionsMonthly: number,
  netMonthly: number,
  netAnnual: number
): SalaryBreakdownItem[] {
  const pct = (amount: number) => (grossMonthly > 0 ? (amount / grossMonthly) * 100 : 0);

  return [
    {
      id: 'gross_salary',
      name: 'Gross Remuneration (Cost to Company / Basic)',
      category: 'income',
      monthlyAmount: grossMonthly,
      annualAmount: grossAnnual,
      percentageOfGross: 100,
    },
    {
      id: 'pension_fund',
      name: 'Pension / Provident / RA Contribution (s11F)',
      category: 'pre_tax_deduction',
      monthlyAmount: pensionMonthly,
      annualAmount: pensionAnnual,
      percentageOfGross: pct(pensionMonthly),
      description: 'Tax-exempt retirement contribution reducing your taxable income.',
    },
    {
      id: 'paye_tax',
      name: 'SARS PAYE Income Tax',
      category: 'tax',
      monthlyAmount: payeMonthly,
      annualAmount: payeAnnual,
      percentageOfGross: pct(payeMonthly),
      description: 'Statutory income tax deducted after rebates and medical credits.',
    },
    {
      id: 'uif',
      name: 'UIF (Unemployment Insurance Fund)',
      category: 'statutory',
      monthlyAmount: uifMonthly,
      annualAmount: uifAnnual,
      percentageOfGross: pct(uifMonthly),
      description: '1% statutory deduction capped at R177.12 per month.',
    },
    {
      id: 'other_deductions',
      name: 'Other Voluntary / Medical Deductions',
      category: 'post_tax_deduction',
      monthlyAmount: otherDeductionsMonthly,
      annualAmount: otherDeductionsMonthly * 12,
      percentageOfGross: pct(otherDeductionsMonthly),
    },
    {
      id: 'take_home_pay',
      name: 'Net Take-Home Pay (In Your Bank)',
      category: 'take_home',
      monthlyAmount: netMonthly,
      annualAmount: netAnnual,
      percentageOfGross: pct(netMonthly),
      description: 'Actual disposable salary transferred to your bank account.',
    },
  ];
}

export function calculateSalary(input: SalaryCalculationInput): SalaryCalculationResult {
  const isMonthly = input.period === 'monthly';
  const grossMonthly = isMonthly ? input.grossSalary : input.grossSalary / 12;
  const grossAnnual = isMonthly ? input.grossSalary * 12 : input.grossSalary;

  const allowablePensionAnnual = resolvePensionAnnual(grossAnnual, input);
  const pensionMonthly = allowablePensionAnnual / 12;

  const preTaxOtherAnnual = input.otherPreTaxDeductions * 12;
  const taxableAnnual = Math.max(0, grossAnnual - allowablePensionAnnual - preTaxOtherAnnual);
  const taxableMonthly = taxableAnnual / 12;

  const { grossTax: taxBeforeRebatesAnnual, marginalRate } = calculateSarsGrossTax(taxableAnnual);
  const rebateAnnual = getSarsAnnualTaxRebate(input.ageCategory);

  const medicalCreditsAnnual = input.hasMedicalAid
    ? calculateMedicalSchemeTaxCreditsAnnual(input.medicalAidMembers)
    : 0;

  const netPayeAnnual = Math.max(0, taxBeforeRebatesAnnual - rebateAnnual - medicalCreditsAnnual);
  const payeMonthly = netPayeAnnual / 12;

  const uifMonthly = calculateUifMonthly(grossMonthly);
  const uifAnnual = uifMonthly * 12;

  const postTaxOtherMonthly = input.medicalAidContribution + input.otherPostTaxDeductions;
  const totalDeductionsMonthly = pensionMonthly + payeMonthly + uifMonthly + postTaxOtherMonthly;
  const totalDeductionsAnnual = totalDeductionsMonthly * 12;

  const netMonthly = Math.max(0, grossMonthly - totalDeductionsMonthly);
  const netAnnual = netMonthly * 12;

  const effectiveTaxRate = grossAnnual > 0 ? (netPayeAnnual / grossAnnual) * 100 : 0;

  // Calculate tax saved by pension contribution
  const { grossTax: taxWithoutPension } = calculateSarsGrossTax(grossAnnual);
  const payeWithoutPension = Math.max(0, taxWithoutPension - rebateAnnual - medicalCreditsAnnual);
  const taxSavedByPensionMonthly = Math.max(0, (payeWithoutPension - netPayeAnnual) / 12);

  const breakdownItems = buildSalaryBreakdownItems(
    grossMonthly,
    grossAnnual,
    pensionMonthly,
    allowablePensionAnnual,
    payeMonthly,
    netPayeAnnual,
    uifMonthly,
    uifAnnual,
    postTaxOtherMonthly,
    netMonthly,
    netAnnual
  );

  return {
    period: input.period,
    grossSalaryMonthly: grossMonthly,
    grossSalaryAnnual: grossAnnual,
    pensionDeductionMonthly: pensionMonthly,
    pensionDeductionAnnual: allowablePensionAnnual,
    allowableRetirementDeductionAnnual: allowablePensionAnnual,
    taxableIncomeMonthly: taxableMonthly,
    taxableIncomeAnnual: taxableAnnual,
    grossTaxBeforeRebatesAnnual: taxBeforeRebatesAnnual,
    taxRebateAnnual: rebateAnnual,
    medicalTaxCreditsAnnual: medicalCreditsAnnual,
    payeTaxMonthly: payeMonthly,
    payeTaxAnnual: netPayeAnnual,
    uifMonthly,
    uifAnnual,
    totalDeductionsMonthly,
    totalDeductionsAnnual,
    netSalaryMonthly: netMonthly,
    netSalaryAnnual: netAnnual,
    effectiveTaxRate,
    marginalTaxRate: marginalRate,
    taxSavedByPensionMonthly,
    breakdownItems,
  };
}

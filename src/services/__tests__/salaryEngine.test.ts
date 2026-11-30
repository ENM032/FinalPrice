import { describe, it, expect } from 'vitest';
import {
  getSarsAnnualTaxRebate,
  calculateMedicalSchemeTaxCreditsAnnual,
  calculateUifMonthly,
  calculateSalary,
} from '../salaryEngine';

describe('South African Salary & PAYE Tax Engine', () => {
  it('charges R0 PAYE for salaries below the SARS tax threshold', () => {
    // R6,000/mo = R72,000/yr, below R95,750 threshold
    const result = calculateSalary({
      period: 'monthly',
      grossSalary: 6000,
      ageCategory: 'under_65',
      pensionFundContribution: 0,
      isPensionPercentage: false,
      hasMedicalAid: false,
      medicalAidMembers: 0,
      medicalAidContribution: 0,
      otherPreTaxDeductions: 0,
      otherPostTaxDeductions: 0,
    });

    expect(result.payeTaxMonthly).toBe(0);
    expect(result.payeTaxAnnual).toBe(0);
    expect(result.uifMonthly).toBe(60); // 1% of 6,000
    expect(result.netSalaryMonthly).toBe(5940);
  });

  it('correctly calculates SARS PAYE and capped UIF for a standard salary', () => {
    // R35,000/mo = R420,000/yr
    const result = calculateSalary({
      period: 'monthly',
      grossSalary: 35000,
      ageCategory: 'under_65',
      pensionFundContribution: 0,
      isPensionPercentage: false,
      hasMedicalAid: false,
      medicalAidMembers: 0,
      medicalAidContribution: 0,
      otherPreTaxDeductions: 0,
      otherPostTaxDeductions: 0,
    });

    // Gross tax: 77,362 + (420,000 - 370,500) * 0.31 = 92,707
    // Less primary rebate 17,235 = 75,472/yr = 6,289.33/mo
    expect(result.payeTaxAnnual).toBeCloseTo(75472, 0);
    expect(result.payeTaxMonthly).toBeCloseTo(6289.33, 1);
    expect(result.uifMonthly).toBeCloseTo(177.12, 2); // capped at R177.12
    expect(result.marginalTaxRate).toBe(31);
    expect(result.netSalaryMonthly).toBeCloseTo(35000 - 6289.33 - 177.12, 1);
  });

  it('correctly deducts pension fund contributions to lower taxable income', () => {
    // R50,000/mo with 10% pension (R5,000/mo)
    const result = calculateSalary({
      period: 'monthly',
      grossSalary: 50000,
      ageCategory: 'under_65',
      pensionFundContribution: 10,
      isPensionPercentage: true,
      hasMedicalAid: false,
      medicalAidMembers: 0,
      medicalAidContribution: 0,
      otherPreTaxDeductions: 0,
      otherPostTaxDeductions: 0,
    });

    expect(result.pensionDeductionMonthly).toBe(5000);
    expect(result.taxableIncomeMonthly).toBe(45000);
    expect(result.taxSavedByPensionMonthly).toBeGreaterThan(1500);
  });

  it('correctly applies Section 6A Medical Scheme Fees Tax Credits for family', () => {
    // 3 family members: 364 + 364 + 246 = R974/month = R11,688/yr credit
    const annualCredits = calculateMedicalSchemeTaxCreditsAnnual(3);
    expect(annualCredits).toBe(11688);

    const result = calculateSalary({
      period: 'monthly',
      grossSalary: 35000,
      ageCategory: 'under_65',
      pensionFundContribution: 0,
      isPensionPercentage: false,
      hasMedicalAid: true,
      medicalAidMembers: 3,
      medicalAidContribution: 4500,
      otherPreTaxDeductions: 0,
      otherPostTaxDeductions: 0,
    });

    // Medical tax credit directly reduces PAYE by R974/mo
    expect(result.medicalTaxCreditsAnnual).toBe(11688);
    expect(result.payeTaxMonthly).toBeCloseTo(6289.33 - 974, 1);
  });

  it('correctly applies secondary rebate for taxpayers age 65 to 74', () => {
    const under65Rebate = getSarsAnnualTaxRebate('under_65');
    const seniorRebate = getSarsAnnualTaxRebate('65_to_74');

    expect(under65Rebate).toBe(17235);
    expect(seniorRebate).toBe(17235 + 9444); // R26,679
  });

  it('enforces maximum monthly UIF contribution cap of R177.12', () => {
    expect(calculateUifMonthly(10000)).toBe(100);
    expect(calculateUifMonthly(17712)).toBeCloseTo(177.12, 2);
    expect(calculateUifMonthly(100000)).toBeCloseTo(177.12, 2);
  });
});

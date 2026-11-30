import { describe, it, expect } from 'vitest';
import {
  calculateSarsTransferDuty,
  calculateConveyancingAttorneyFee,
  calculateDeedsOfficeFee,
  calculatePropertyCosts,
} from '../propertyEngine';

describe('Property Purchase Cost Engine (South Africa)', () => {
  it('charges 0% SARS transfer duty for properties under or equal to R1,100,000', () => {
    expect(calculateSarsTransferDuty(800000)).toBe(0);
    expect(calculateSarsTransferDuty(1100000)).toBe(0);
  });

  it('correctly calculates SARS transfer duty in the 3% bracket (R1.1m to R1.5125m)', () => {
    // R1,500,000: (1,500,000 - 1,100,000) * 0.03 = 400,000 * 0.03 = 12,000
    expect(calculateSarsTransferDuty(1500000)).toBe(12000);
  });

  it('correctly calculates SARS transfer duty in the 6% bracket (R1.5125m to R2.1175m)', () => {
    // R2,000,000: 12,375 + (2,000,000 - 1,512,500) * 0.06 = 12,375 + 29,250 = 41,625
    expect(calculateSarsTransferDuty(2000000)).toBe(41625);
  });

  it('exempts transfer duty when buying directly from a developer (VAT inclusive)', () => {
    expect(calculateSarsTransferDuty(3500000, true)).toBe(0);
  });

  it('correctly calculates conveyancing and deeds office statutory fees', () => {
    expect(calculateConveyancingAttorneyFee(1500000)).toBe(25000);
    expect(calculateDeedsOfficeFee(1500000)).toBe(1640);
  });

  it('computes total costs for a cash purchase (no bond)', () => {
    const result = calculatePropertyCosts({
      purchasePrice: 1500000,
      isPurchasedFromDeveloper: false,
      isFinancedByBond: false,
      depositAmount: 1500000,
      bondAmount: 0,
      includeSundries: true,
    });

    expect(result.transferDuty).toBe(12000);
    expect(result.transferAttorneyFee).toBe(25000);
    expect(result.transferAttorneyVat).toBe(3750); // 25,000 * 0.15
    expect(result.transferDeedsOfficeFee).toBe(1640);
    expect(result.totalBondCost).toBe(0);
    expect(result.totalPropertyOutflow).toBeGreaterThan(1500000);
    expect(result.upfrontCashRequired).toBe(result.totalPropertyOutflow);
  });

  it('correctly sets upfront cash to full purchase price + transfer fees when bond is toggled off even if deposit was smaller', () => {
    const result = calculatePropertyCosts({
      purchasePrice: 1500000,
      isPurchasedFromDeveloper: false,
      isFinancedByBond: false,
      depositAmount: 150000,
      bondAmount: 0,
      includeSundries: true,
    });

    expect(result.upfrontCashRequired).toBe(result.purchasePrice + result.totalTransferCost);
    expect(result.upfrontCashRequired).toBe(result.totalPropertyOutflow);
  });

  it('computes total costs and upfront cash for a bond-financed purchase', () => {
    const result = calculatePropertyCosts({
      purchasePrice: 1500000,
      isPurchasedFromDeveloper: false,
      isFinancedByBond: true,
      depositAmount: 150000, // 10% deposit
      bondAmount: 1350000, // 90% bond
      includeSundries: true,
    });

    expect(result.isFinancedByBond).toBe(true);
    expect(result.totalBondCost).toBeGreaterThan(30000); // attorney + vat + deeds + init
    expect(result.bankInitiationFee).toBeCloseTo(6037.50, 1);
    expect(result.upfrontCashRequired).toBe(
      result.depositAmount + result.totalTransferCost + result.totalBondCost
    );
  });
});

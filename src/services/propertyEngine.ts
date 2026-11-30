import type {
  PropertyCalculationInput,
  PropertyCalculationResult,
  PropertyFeeLineItem,
} from '../types/property';

const VAT_RATE = 0.15;
const BANK_INITIATION_FEE_CAP = 6037.50; // NCA statutory cap incl VAT
const TRANSFER_SUNDRIES_BASE = 2200; // Postage, petties, FICA, rates certificate
const BOND_SUNDRIES_BASE = 2000; // Postage, petties, electronic instruction

export function calculateSarsTransferDuty(
  propertyValue: number,
  isPurchasedFromDeveloper = false
): number {
  if (isPurchasedFromDeveloper || propertyValue <= 1100000) {
    return 0;
  }

  if (propertyValue <= 1512500) {
    return (propertyValue - 1100000) * 0.03;
  }

  if (propertyValue <= 2117500) {
    return 12375 + (propertyValue - 1512500) * 0.06;
  }

  if (propertyValue <= 2722500) {
    return 48675 + (propertyValue - 2117500) * 0.08;
  }

  if (propertyValue <= 12100000) {
    return 97075 + (propertyValue - 2722500) * 0.11;
  }

  return 1128600 + (propertyValue - 12100000) * 0.13;
}

export function calculateConveyancingAttorneyFee(value: number): number {
  if (value <= 0) return 0;
  if (value <= 100000) return 6800;
  if (value <= 200000) return 8200;
  if (value <= 400000) return 10500;
  if (value <= 600000) return 14000;
  if (value <= 800000) return 17000;
  if (value <= 1000000) return 20000;
  if (value <= 1500000) return 25000;
  if (value <= 2000000) return 30000;
  if (value <= 3000000) return 37000;
  if (value <= 5000000) return 46000;
  return 46000 + (value - 5000000) * 0.005;
}

export function calculateDeedsOfficeFee(value: number): number {
  if (value <= 0) return 0;
  if (value <= 100000) return 55;
  if (value <= 200000) return 110;
  if (value <= 300000) return 665;
  if (value <= 600000) return 830;
  if (value <= 800000) return 1230;
  if (value <= 1000000) return 1390;
  if (value <= 2000000) return 1640;
  if (value <= 4000000) return 2060;
  if (value <= 6000000) return 2470;
  if (value <= 8000000) return 3310;
  if (value <= 10000000) return 4130;
  return 4970;
}

function buildTransferLineItems(
  transferDuty: number,
  attorneyFee: number,
  deedsFee: number,
  sundriesWithVat: number
): PropertyFeeLineItem[] {
  const attorneyVat = attorneyFee * VAT_RATE;
  return [
    {
      id: 'transfer_duty',
      category: 'statutory',
      name: 'SARS Transfer Duty (Tax)',
      amount: transferDuty,
      vatAmount: 0,
      totalWithVat: transferDuty,
      description: 'Government tax on property acquisition (R0 for properties ≤ R1.1m or developer purchases).',
    },
    {
      id: 'transfer_attorney',
      category: 'transfer',
      name: 'Transfer Conveyancing Attorney Fee',
      amount: attorneyFee,
      vatAmount: attorneyVat,
      totalWithVat: attorneyFee + attorneyVat,
      description: 'Conveyancer fee based on recommended Law Society tariffs (+ 15% VAT).',
    },
    {
      id: 'transfer_deeds',
      category: 'transfer',
      name: 'Deeds Office Property Registration Fee',
      amount: deedsFee,
      vatAmount: 0,
      totalWithVat: deedsFee,
      description: 'Government Deeds Registry charge for transferring title deed.',
    },
    {
      id: 'transfer_sundries',
      category: 'transfer',
      name: 'Transfer Petties, FICA & Rates Clearance',
      amount: TRANSFER_SUNDRIES_BASE,
      vatAmount: TRANSFER_SUNDRIES_BASE * VAT_RATE,
      totalWithVat: sundriesWithVat,
      description: 'Administrative disbursements, FICA compliance, and municipal clearance costs.',
    },
  ];
}

function buildBondLineItems(
  bondAttorneyFee: number,
  bondDeedsFee: number,
  bondSundriesWithVat: number
): PropertyFeeLineItem[] {
  const bondAttorneyVat = bondAttorneyFee * VAT_RATE;
  return [
    {
      id: 'bond_attorney',
      category: 'bond',
      name: 'Bond Registration Attorney Fee',
      amount: bondAttorneyFee,
      vatAmount: bondAttorneyVat,
      totalWithVat: bondAttorneyFee + bondAttorneyVat,
      description: 'Attorney fees for registering mortgage bond with the bank (+ 15% VAT).',
    },
    {
      id: 'bond_deeds',
      category: 'bond',
      name: 'Deeds Office Bond Registration Fee',
      amount: bondDeedsFee,
      vatAmount: 0,
      totalWithVat: bondDeedsFee,
      description: 'Deeds Registry statutory charge for registering mortgage deed.',
    },
    {
      id: 'bond_sundries',
      category: 'bond',
      name: 'Bond Petties & Electronic Instruction',
      amount: BOND_SUNDRIES_BASE,
      vatAmount: BOND_SUNDRIES_BASE * VAT_RATE,
      totalWithVat: bondSundriesWithVat,
      description: 'Bank electronic instruction fees and conveyancer post & petties.',
    },
    {
      id: 'bank_initiation',
      category: 'bond',
      name: 'Bank Home Loan Initiation Fee',
      amount: BANK_INITIATION_FEE_CAP / (1 + VAT_RATE),
      vatAmount: BANK_INITIATION_FEE_CAP - (BANK_INITIATION_FEE_CAP / (1 + VAT_RATE)),
      totalWithVat: BANK_INITIATION_FEE_CAP,
      description: 'NCA statutory capped bank admin fee for opening bond account.',
    },
  ];
}

export function calculatePropertyCosts(input: PropertyCalculationInput): PropertyCalculationResult {
  const {
    purchasePrice,
    isPurchasedFromDeveloper,
    isFinancedByBond,
    depositAmount,
    bondAmount,
    includeSundries = true,
  } = input;

  const transferDuty = calculateSarsTransferDuty(purchasePrice, isPurchasedFromDeveloper);
  const transferAttorneyFee = calculateConveyancingAttorneyFee(purchasePrice);
  const transferAttorneyVat = transferAttorneyFee * VAT_RATE;
  const transferDeedsOfficeFee = calculateDeedsOfficeFee(purchasePrice);
  const transferSundriesWithVat = includeSundries ? TRANSFER_SUNDRIES_BASE * (1 + VAT_RATE) : 0;

  const totalTransferCost =
    transferDuty +
    transferAttorneyFee +
    transferAttorneyVat +
    transferDeedsOfficeFee +
    transferSundriesWithVat;

  const validBondAmount = isFinancedByBond ? Math.min(purchasePrice, Math.max(0, bondAmount)) : 0;
  const bondAttorneyFee = isFinancedByBond ? calculateConveyancingAttorneyFee(validBondAmount) : 0;
  const bondAttorneyVat = bondAttorneyFee * VAT_RATE;
  const bondDeedsOfficeFee = isFinancedByBond ? calculateDeedsOfficeFee(validBondAmount) : 0;
  const bondSundriesWithVat = isFinancedByBond && includeSundries ? BOND_SUNDRIES_BASE * (1 + VAT_RATE) : 0;
  const bankInitiationFee = isFinancedByBond ? BANK_INITIATION_FEE_CAP : 0;

  const totalBondCost =
    bondAttorneyFee +
    bondAttorneyVat +
    bondDeedsOfficeFee +
    bondSundriesWithVat +
    bankInitiationFee;

  const transferItems = buildTransferLineItems(
    transferDuty,
    transferAttorneyFee,
    transferDeedsOfficeFee,
    transferSundriesWithVat
  );

  const bondItems = isFinancedByBond
    ? buildBondLineItems(bondAttorneyFee, bondDeedsOfficeFee, bondSundriesWithVat)
    : [];

  const safeDeposit = isFinancedByBond ? Math.max(0, depositAmount ?? 0) : purchasePrice;
  const totalFeesAndTaxes = totalTransferCost + totalBondCost;
  const totalPropertyOutflow = purchasePrice + totalFeesAndTaxes;
  const upfrontCashRequired = isFinancedByBond
    ? safeDeposit + totalFeesAndTaxes
    : totalPropertyOutflow;

  return {
    purchasePrice,
    depositAmount: safeDeposit,
    transferDuty,
    transferAttorneyFee,
    transferAttorneyVat,
    transferDeedsOfficeFee,
    transferSundriesWithVat,
    totalTransferCost,
    isFinancedByBond,
    bondAmount: validBondAmount,
    bondAttorneyFee,
    bondAttorneyVat,
    bondDeedsOfficeFee,
    bondSundriesWithVat,
    bankInitiationFee,
    totalBondCost,
    totalCombinedAttorneyFees: transferAttorneyFee + bondAttorneyFee,
    totalFeesAndTaxes,
    totalPropertyOutflow,
    upfrontCashRequired,
    breakdownItems: [...transferItems, ...bondItems],
  };
}

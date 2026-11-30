export interface PropertyCalculationInput {
  purchasePrice: number;
  isPurchasedFromDeveloper: boolean;
  isFinancedByBond: boolean;
  depositAmount: number;
  bondAmount: number;
  includeSundries: boolean;
}

export interface PropertyFeeLineItem {
  id: string;
  category: 'transfer' | 'bond' | 'statutory';
  name: string;
  amount: number;
  vatAmount: number;
  totalWithVat: number;
  description: string;
}

export interface PropertyCalculationResult {
  purchasePrice: number;
  depositAmount: number;
  transferDuty: number;
  transferAttorneyFee: number;
  transferAttorneyVat: number;
  transferDeedsOfficeFee: number;
  transferSundriesWithVat: number;
  totalTransferCost: number;

  isFinancedByBond: boolean;
  bondAmount: number;
  bondAttorneyFee: number;
  bondAttorneyVat: number;
  bondDeedsOfficeFee: number;
  bondSundriesWithVat: number;
  bankInitiationFee: number;
  totalBondCost: number;

  totalCombinedAttorneyFees: number;
  totalFeesAndTaxes: number;
  totalPropertyOutflow: number;
  upfrontCashRequired: number;
  breakdownItems: PropertyFeeLineItem[];
}

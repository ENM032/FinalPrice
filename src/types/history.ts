import type { AppMode } from '../components/Navbar';

export interface CalculationHistoryItem {
  id: string;
  mode: AppMode;
  subCategory: string;
  title: string;
  notes: string;
  primaryAmount: number;
  currency: string;
  inputsJson: string;
  resultsJson: string;
  isFavorite: boolean;
  tags: string[];
  createdAt: number;
  updatedAt: number;
}

export interface SaveHistoryPayload {
  mode: AppMode;
  subCategory: string;
  title: string;
  notes?: string;
  primaryAmount: number;
  currency?: string;
  inputs: unknown;
  results: unknown;
  tags?: string[];
  isFavorite?: boolean;
}

export interface HistoryFilterOptions {
  mode?: 'all' | AppMode;
  searchQuery?: string;
  onlyFavorites?: boolean;
  limit?: number;
  offset?: number;
}

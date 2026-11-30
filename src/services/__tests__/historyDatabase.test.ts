import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  initializeDatabase,
  addHistoryRecord,
  queryHistoryRecords,
  toggleHistoryFavorite,
  deleteHistoryRecord,
  clearAllHistoryRecords,
  resetDatabaseInstanceForTesting,
} from '../historyDatabase';
import type { SaveHistoryPayload } from '../../types/history';

// Mock historyStorage so IndexedDB isn't required in headless Node/Vitest
vi.mock('../historyStorage', () => ({
  loadDatabaseBinary: vi.fn().mockResolvedValue(null),
  saveDatabaseBinary: vi.fn().mockResolvedValue(undefined),
  clearDatabaseBinary: vi.fn().mockResolvedValue(undefined),
}));

describe('historyDatabase (SQLite)', () => {
  beforeEach(async () => {
    resetDatabaseInstanceForTesting();
    await clearAllHistoryRecords();
  });

  it('initializes database and creates table schema without error', async () => {
    const db = await initializeDatabase();
    expect(db).toBeDefined();
  });

  it('inserts and queries a calculation history record with parameterized SQL', async () => {
    const payload: SaveHistoryPayload = {
      mode: 'platform_fees',
      subCategory: 'Aucor Auction',
      title: 'Aucor Vehicle - R 125,000.00',
      notes: 'Test note for Aucor calculation',
      primaryAmount: 125000,
      currency: 'ZAR',
      inputs: { baseAmount: 100000, platformId: 'aucor' },
      results: { totalFinalPrice: 125000 },
      isFavorite: false,
      tags: ['vehicle', 'auction'],
    };

    const saved = await addHistoryRecord(payload);
    expect(saved.id).toBeDefined();
    expect(saved.title).toBe(payload.title);
    expect(saved.primaryAmount).toBe(125000);

    const records = await queryHistoryRecords({ mode: 'platform_fees' });
    expect(records.length).toBe(1);
    expect(records[0].title).toBe('Aucor Vehicle - R 125,000.00');
    expect(records[0].subCategory).toBe('Aucor Auction');
    expect(records[0].isFavorite).toBe(false);
  });

  it('filters by search query safely using parameterized LIKE wildcard', async () => {
    await addHistoryRecord({
      mode: 'property',
      subCategory: 'Property Purchase',
      title: 'Durban Beachfront Apartment',
      primaryAmount: 2500000,
      inputs: {},
      results: {},
    });

    await addHistoryRecord({
      mode: 'salary',
      subCategory: 'Salary & Tax',
      title: 'Senior Developer Take-Home',
      primaryAmount: 65000,
      inputs: {},
      results: {},
    });

    const searchResults = await queryHistoryRecords({ searchQuery: 'Beachfront' });
    expect(searchResults.length).toBe(1);
    expect(searchResults[0].title).toBe('Durban Beachfront Apartment');

    const emptyResults = await queryHistoryRecords({ searchQuery: 'NonExistentItemXYZ' });
    expect(emptyResults.length).toBe(0);
  });

  it('toggles favorite flag and filters by starred', async () => {
    const item = await addHistoryRecord({
      mode: 'finance',
      subCategory: 'Vehicle Finance',
      title: 'Toyota Hilux 2.8 GD-6',
      primaryAmount: 8500,
      inputs: {},
      results: {},
      isFavorite: false,
    });

    expect(item.isFavorite).toBe(false);

    await toggleHistoryFavorite(item.id);
    let starred = await queryHistoryRecords({ onlyFavorites: true });
    expect(starred.length).toBe(1);
    expect(starred[0].id).toBe(item.id);

    await toggleHistoryFavorite(item.id);
    starred = await queryHistoryRecords({ onlyFavorites: true });
    expect(starred.length).toBe(0);
  });

  it('deletes a single history record and clears all history records', async () => {
    const item1 = await addHistoryRecord({
      mode: 'platform_fees',
      subCategory: 'Yaga',
      title: 'Vintage Jacket',
      primaryAmount: 450,
      inputs: {},
      results: {},
    });

    const item2 = await addHistoryRecord({
      mode: 'platform_fees',
      subCategory: 'Bob Shop',
      title: 'Retro Gaming Console',
      primaryAmount: 1800,
      inputs: {},
      results: {},
    });

    let records = await queryHistoryRecords();
    expect(records.length).toBe(2);

    await deleteHistoryRecord(item1.id);
    records = await queryHistoryRecords();
    expect(records.length).toBe(1);
    expect(records[0].id).toBe(item2.id);

    await clearAllHistoryRecords();
    records = await queryHistoryRecords();
    expect(records.length).toBe(0);
  });
});

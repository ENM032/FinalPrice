import initSqlJs, { type Database, type SqlJsStatic } from 'sql.js';
import { loadDatabaseBinary, saveDatabaseBinary } from './historyStorage';
import type { CalculationHistoryItem, HistoryFilterOptions, SaveHistoryPayload } from '../types/history';

let sqliteModule: SqlJsStatic | null = null;
let databaseInstance: Database | null = null;
let saveDebounceTimer: ReturnType<typeof setTimeout> | null = null;

const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS calculation_history (
    id TEXT PRIMARY KEY,
    mode TEXT NOT NULL,
    sub_category TEXT NOT NULL,
    title TEXT NOT NULL,
    notes TEXT NOT NULL DEFAULT '',
    primary_amount REAL NOT NULL,
    currency TEXT NOT NULL DEFAULT 'ZAR',
    inputs_json TEXT NOT NULL,
    results_json TEXT NOT NULL,
    is_favorite INTEGER NOT NULL DEFAULT 0,
    tags TEXT NOT NULL DEFAULT '',
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_history_mode_created ON calculation_history(mode, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_history_favorite ON calculation_history(is_favorite, created_at DESC);
`;

function persistDatabaseDebounced(): void {
  if (saveDebounceTimer) clearTimeout(saveDebounceTimer);
  saveDebounceTimer = setTimeout(() => {
    if (!databaseInstance) return;
    const binary = databaseInstance.export();
    saveDatabaseBinary(binary);
  }, 300);
}

function getWasmPath(): string {
  if (typeof window === 'undefined') {
    return './public/sql-wasm.wasm';
  }
  return '/sql-wasm.wasm';
}

export async function initializeDatabase(): Promise<Database> {
  if (databaseInstance) return databaseInstance;

  if (!sqliteModule) {
    sqliteModule = await initSqlJs({
      locateFile: () => getWasmPath(),
    });
  }

  const existingBinary = await loadDatabaseBinary();
  databaseInstance = existingBinary
    ? new sqliteModule.Database(existingBinary)
    : new sqliteModule.Database();

  databaseInstance.run(SCHEMA_SQL);
  return databaseInstance;
}

export function resetDatabaseInstanceForTesting(): void {
  if (databaseInstance) {
    databaseInstance.close();
    databaseInstance = null;
  }
}

function buildInsertParams(payload: SaveHistoryPayload, id: string, timestamp: number) {
  const tagsString = payload.tags ? payload.tags.join(',') : '';
  const isFav = payload.isFavorite ? 1 : 0;
  return [
    id,
    payload.mode,
    payload.subCategory,
    payload.title,
    payload.notes || '',
    payload.primaryAmount,
    payload.currency || 'ZAR',
    JSON.stringify(payload.inputs),
    JSON.stringify(payload.results),
    isFav,
    tagsString,
    timestamp,
    timestamp,
  ];
}

export async function addHistoryRecord(payload: SaveHistoryPayload): Promise<CalculationHistoryItem> {
  const db = await initializeDatabase();
  const id = crypto.randomUUID();
  const timestamp = Date.now();

  const insertSql = `
    INSERT INTO calculation_history (
      id, mode, sub_category, title, notes, primary_amount, currency,
      inputs_json, results_json, is_favorite, tags, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  db.run(insertSql, buildInsertParams(payload, id, timestamp));
  persistDatabaseDebounced();

  return {
    id,
    mode: payload.mode,
    subCategory: payload.subCategory,
    title: payload.title,
    notes: payload.notes || '',
    primaryAmount: payload.primaryAmount,
    currency: payload.currency || 'ZAR',
    inputsJson: JSON.stringify(payload.inputs),
    resultsJson: JSON.stringify(payload.results),
    isFavorite: Boolean(payload.isFavorite),
    tags: payload.tags || [],
    createdAt: timestamp,
    updatedAt: timestamp,
  };
}

function buildWhereClause(filter: HistoryFilterOptions): {
  whereClause: string;
  parameters: (string | number)[];
} {
  const { mode = 'all', searchQuery = '', onlyFavorites = false } = filter;
  const conditions: string[] = [];
  const parameters: (string | number)[] = [];

  if (mode !== 'all') {
    conditions.push('mode = ?');
    parameters.push(mode);
  }
  if (onlyFavorites) {
    conditions.push('is_favorite = 1');
  }
  if (searchQuery.trim().length > 0) {
    conditions.push('(title LIKE ? OR notes LIKE ? OR sub_category LIKE ? OR tags LIKE ?)');
    const wildcard = `%${searchQuery.trim()}%`;
    parameters.push(wildcard, wildcard, wildcard, wildcard);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  return { whereClause, parameters };
}

function mapRowToHistoryItem(row: Record<string, unknown>): CalculationHistoryItem {
  return {
    id: String(row.id),
    mode: row.mode as CalculationHistoryItem['mode'],
    subCategory: String(row.sub_category),
    title: String(row.title),
    notes: String(row.notes || ''),
    primaryAmount: Number(row.primary_amount),
    currency: String(row.currency || 'ZAR'),
    inputsJson: String(row.inputs_json),
    resultsJson: String(row.results_json),
    isFavorite: Number(row.is_favorite) === 1,
    tags: String(row.tags || '').split(',').filter(Boolean),
    createdAt: Number(row.created_at),
    updatedAt: Number(row.updated_at),
  };
}

export async function queryHistoryRecords(filter: HistoryFilterOptions = {}): Promise<CalculationHistoryItem[]> {
  const db = await initializeDatabase();
  const { limit = 100, offset = 0 } = filter;
  const { whereClause, parameters } = buildWhereClause(filter);

  const querySql = `
    SELECT id, mode, sub_category, title, notes, primary_amount, currency,
           inputs_json, results_json, is_favorite, tags, created_at, updated_at
    FROM calculation_history
    ${whereClause}
    ORDER BY created_at DESC
    LIMIT ? OFFSET ?
  `;

  parameters.push(limit, offset);
  const statement = db.prepare(querySql);
  statement.bind(parameters);

  const results: CalculationHistoryItem[] = [];
  while (statement.step()) {
    results.push(mapRowToHistoryItem(statement.getAsObject()));
  }
  statement.free();

  return results;
}

export async function toggleHistoryFavorite(id: string): Promise<boolean> {
  const db = await initializeDatabase();
  const selectSql = 'SELECT is_favorite FROM calculation_history WHERE id = ?';
  const statement = db.prepare(selectSql);
  statement.bind([id]);

  if (!statement.step()) {
    statement.free();
    return false;
  }

  const currentFav = Number(statement.getAsObject().is_favorite);
  statement.free();

  const newFav = currentFav === 1 ? 0 : 1;
  const updateSql = 'UPDATE calculation_history SET is_favorite = ?, updated_at = ? WHERE id = ?';
  db.run(updateSql, [newFav, Date.now(), id]);
  persistDatabaseDebounced();

  return true;
}

export async function deleteHistoryRecord(id: string): Promise<boolean> {
  const db = await initializeDatabase();
  const deleteSql = 'DELETE FROM calculation_history WHERE id = ?';
  db.run(deleteSql, [id]);
  persistDatabaseDebounced();
  return true;
}

export async function clearAllHistoryRecords(): Promise<boolean> {
  const db = await initializeDatabase();
  db.run('DELETE FROM calculation_history');
  persistDatabaseDebounced();
  return true;
}

export async function exportDatabaseFile(): Promise<Blob> {
  const db = await initializeDatabase();
  const binary = db.export();
  return new Blob([binary.buffer as ArrayBuffer], { type: 'application/x-sqlite3' });
}

export async function importDatabaseFile(bytes: Uint8Array): Promise<boolean> {
  if (!sqliteModule) {
    sqliteModule = await initSqlJs({
      locateFile: () => getWasmPath(),
    });
  }

  if (databaseInstance) {
    databaseInstance.close();
  }

  databaseInstance = new sqliteModule.Database(bytes);
  databaseInstance.run(SCHEMA_SQL);
  await saveDatabaseBinary(bytes);
  return true;
}

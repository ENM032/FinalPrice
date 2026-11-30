import { useState, useEffect, useCallback } from 'react';
import {
  addHistoryRecord,
  queryHistoryRecords,
  toggleHistoryFavorite,
  deleteHistoryRecord,
  clearAllHistoryRecords,
  exportDatabaseFile,
  importDatabaseFile,
} from '../services/historyDatabase';
import type { CalculationHistoryItem, HistoryFilterOptions, SaveHistoryPayload } from '../types/history';

export function useCalculationHistory() {
  const [historyItems, setHistoryItems] = useState<CalculationHistoryItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [filter, setFilter] = useState<HistoryFilterOptions>({
    mode: 'all',
    searchQuery: '',
    onlyFavorites: false,
  });

  const refreshHistory = useCallback(async () => {
    try {
      setLoading(true);
      const records = await queryHistoryRecords(filter);
      setHistoryItems(records);
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    refreshHistory();
  }, [refreshHistory]);

  const saveCalculation = async (payload: SaveHistoryPayload): Promise<CalculationHistoryItem> => {
    const record = await addHistoryRecord(payload);
    await refreshHistory();
    return record;
  };

  const toggleFavorite = async (id: string): Promise<void> => {
    await toggleHistoryFavorite(id);
    await refreshHistory();
  };

  const removeItem = async (id: string): Promise<void> => {
    await deleteHistoryRecord(id);
    await refreshHistory();
  };

  const removeAll = async (): Promise<void> => {
    await clearAllHistoryRecords();
    await refreshHistory();
  };

  const handleExport = async (): Promise<void> => {
    const blob = await exportDatabaseFile();
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `finalprice_history_${new Date().toISOString().slice(0, 10)}.sqlite`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleImport = async (file: File): Promise<boolean> => {
    const arrayBuffer = await file.arrayBuffer();
    const bytes = new Uint8Array(arrayBuffer);
    const success = await importDatabaseFile(bytes);
    if (success) {
      await refreshHistory();
    }
    return success;
  };

  return {
    historyItems,
    loading,
    filter,
    setFilter,
    saveCalculation,
    toggleFavorite,
    removeItem,
    removeAll,
    exportDatabase: handleExport,
    importDatabase: handleImport,
    refreshHistory,
  };
}

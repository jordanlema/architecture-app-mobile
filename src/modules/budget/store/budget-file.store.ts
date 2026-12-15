import { create } from 'zustand';

import type { BudgetFile } from '@/modules/budget/interfaces/budget-file.interface';

interface BudgetFileState {
  pendingFile: BudgetFile | null;
  setPendingFile: (file: BudgetFile | null) => void;
}

// El archivo XLSX se guarda aquí en vez de en los params de la ruta porque
// la URI del archivo tiene caracteres que expo-router corrompe al serializarla en la URL.
export const useBudgetFileStore = create<BudgetFileState>((set) => ({
  pendingFile: null,
  setPendingFile: (file) => set({ pendingFile: file }),
}));

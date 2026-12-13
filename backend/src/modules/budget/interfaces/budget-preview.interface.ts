export interface BudgetPreviewItem {
  code: string | null;
  description: string;
  unit: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface BudgetPreviewCategory {
  name: string;
  subtotal: number;
  items: BudgetPreviewItem[];
}

export interface BudgetPreview {
  categories: BudgetPreviewCategory[];
  summary: { categories: number; items: number; total: number };
  warnings: string[];
}

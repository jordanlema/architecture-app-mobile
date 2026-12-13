import * as XLSX from 'xlsx';

import { MESSAGES } from '../../../common/constants/messages';
import { isValidUnit, normalizeUnit } from '../constants/units';
import type {
  BudgetPreview,
  BudgetPreviewCategory,
  BudgetPreviewItem,
} from '../interfaces/budget-preview.interface';
import { itemTotal, round2 } from './budget-totals';

const HEADER_SEARCH_LIMIT = 20;
const ROW_LIMIT = 5000;
const WARNING_LIMIT = 100;
const REQUIRED_HEADER_GROUPS = [
  ['categoria', 'capitulo', 'grupo'],
  ['descripcion', 'detalle', 'rubro', 'actividad'],
  ['unidad', 'und', 'u'],
  ['cantidad', 'cant'],
  ['precio unitario', 'p u', 'pu', 'precio unit'],
];

interface Columns {
  categoria: number;
  descripcion: number;
  unidad: number;
  cantidad: number;
  precioUnitario: number;
  codigo?: number;
}

interface ParsedRow {
  category: string;
  code: string | null;
  description: string;
  unit: string;
  quantity: number | null;
  unitPrice: number | null;
  rowNumber: number;
}

type RowValidation =
  | { status: 'empty' }
  | { status: 'invalid'; warning: string }
  | { status: 'valid'; item: BudgetPreviewItem & { category: string } };

export function previewBudgetFile(buffer: Buffer): BudgetPreview {
  try {
    const workbook = XLSX.read(buffer, {
      type: 'buffer',
      cellDates: false,
      dense: true,
    });
    const sheet = workbook.Sheets[workbook.SheetNames[0] ?? ''];
    if (!sheet) throw new Error(MESSAGES.budget.fileInvalid);
    const rows = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
      header: 1,
      raw: true,
      defval: null,
    });
    return buildBudgetPreview(rows);
  } catch (error: unknown) {
    const expectedErrors: string[] = [
      MESSAGES.budget.headerInvalid,
      MESSAGES.budget.noItems,
    ];
    if (error instanceof Error && expectedErrors.includes(error.message))
      throw error;
    throw new Error(MESSAGES.budget.fileInvalid);
  }
}

function buildBudgetPreview(rows: unknown[][]): BudgetPreview {
  if (rows.length > ROW_LIMIT) throw new Error(MESSAGES.budget.fileInvalid);
  const headerIndex = findHeaderIndex(rows);
  if (headerIndex < 0) throw new Error(MESSAGES.budget.headerInvalid);
  const columns = parseHeaderRow(rows[headerIndex] ?? []);
  const groups = new Map<string, BudgetPreviewCategory>();
  const warnings: string[] = [];
  rows
    .slice(headerIndex + 1)
    .forEach((row, index) =>
      addToGroups(
        groups,
        warnings,
        validateRow(parseRow(row, columns, headerIndex + index + 2)),
      ),
    );
  if (!groups.size) throw new Error(MESSAGES.budget.noItems);
  return calculatePreview(groups, warnings);
}

function findHeaderIndex(rows: unknown[][]): number {
  const limit = Math.min(rows.length, HEADER_SEARCH_LIMIT);
  for (let index = 0; index < limit; index += 1) {
    if (
      REQUIRED_HEADER_GROUPS.every((aliases) =>
        rowHasAlias(rows[index] ?? [], aliases),
      )
    )
      return index;
  }
  return -1;
}

function rowHasAlias(row: unknown[], aliases: string[]): boolean {
  return row.some((value) => aliases.includes(normalizeHeader(value)));
}

function parseHeaderRow(row: unknown[]): Columns {
  const indexes = row.map(normalizeHeader);
  return {
    categoria: findAliasIndex(indexes, ['categoria', 'capitulo', 'grupo']),
    descripcion: findAliasIndex(indexes, [
      'descripcion',
      'detalle',
      'rubro',
      'actividad',
    ]),
    unidad: findAliasIndex(indexes, ['unidad', 'und', 'u']),
    cantidad: findAliasIndex(indexes, ['cantidad', 'cant']),
    precioUnitario: findAliasIndex(indexes, [
      'precio unitario',
      'p u',
      'pu',
      'precio unit',
    ]),
    codigo: findAliasIndex(indexes, ['codigo', 'cod', 'item']),
  };
}

function findAliasIndex(headers: string[], aliases: string[]): number {
  return headers.findIndex((header) => aliases.includes(header));
}

function parseRow(
  row: unknown[],
  columns: Columns,
  rowNumber: number,
): ParsedRow {
  return {
    category: cellText(row[columns.categoria]),
    code: cellText(row[columns.codigo ?? -1]),
    description: cellText(row[columns.descripcion]),
    unit: cellText(row[columns.unidad]),
    quantity: cellNumber(row[columns.cantidad]),
    unitPrice: cellNumber(row[columns.precioUnitario]),
    rowNumber,
  };
}

function validateRow(row: ParsedRow): RowValidation {
  if (
    ![row.category, row.code, row.description, row.unit].some(Boolean) &&
    row.quantity === null &&
    row.unitPrice === null
  )
    return { status: 'empty' };
  if (
    !row.category ||
    !row.description ||
    !row.unit ||
    !row.quantity ||
    row.quantity < 0 ||
    row.unitPrice === null ||
    row.unitPrice < 0
  ) {
    return {
      status: 'invalid',
      warning: `Fila ${row.rowNumber}: faltan datos o hay valores numéricos inválidos.`,
    };
  }
  const normalizedUnit = normalizeUnit(row.unit);
  if (!isValidUnit(row.unit))
    return {
      status: 'invalid',
      warning: `Fila ${row.rowNumber}: la unidad "${row.unit}" no está permitida.`,
    };
  return {
    status: 'valid',
    item: {
      category: row.category.trim(),
      code: row.code?.trim() || null,
      description: row.description.trim(),
      unit: normalizedUnit,
      quantity: row.quantity,
      unitPrice: row.unitPrice,
      total: itemTotal(row.quantity, row.unitPrice),
    },
  };
}

function addToGroups(
  groups: Map<string, BudgetPreviewCategory>,
  warnings: string[],
  result: RowValidation,
): void {
  if (result.status === 'empty') return;
  if (result.status === 'invalid') {
    if (warnings.length < WARNING_LIMIT) warnings.push(result.warning);
    return;
  }
  const categoryKey = result.item.category.toLocaleLowerCase();
  const category = groups.get(categoryKey) ?? {
    name: result.item.category,
    subtotal: 0,
    items: [],
  };
  category.items.push(toPreviewItem(result.item));
  groups.set(categoryKey, category);
}

function toPreviewItem(
  item: BudgetPreviewItem & { category: string },
): BudgetPreviewItem {
  return {
    code: item.code,
    description: item.description,
    unit: item.unit,
    quantity: item.quantity,
    unitPrice: item.unitPrice,
    total: item.total,
  };
}

function calculatePreview(
  groups: Map<string, BudgetPreviewCategory>,
  warnings: string[],
): BudgetPreview {
  const categories = [...groups.values()].map((category) => ({
    ...category,
    subtotal: round2(category.items.reduce((sum, item) => sum + item.total, 0)),
  }));
  const items = categories.reduce(
    (sum, category) => sum + category.items.length,
    0,
  );
  const total = round2(
    categories.reduce((sum, category) => sum + category.subtotal, 0),
  );
  return {
    categories,
    summary: { categories: categories.length, items, total },
    warnings,
  };
}

function cellText(value: unknown): string {
  return typeof value === 'string' || typeof value === 'number'
    ? String(value).trim()
    : '';
}

function cellNumber(value: unknown): number | null {
  if (typeof value === 'number') return Number.isFinite(value) ? value : null;
  if (typeof value !== 'string') return null;
  const normalized = normalizeDecimal(value);
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : null;
}

function normalizeDecimal(value: string): string {
  const cleaned = value.trim().replace(/\s/g, '').replace(/[$€]/g, '');
  const decimalSeparator =
    cleaned.lastIndexOf(',') > cleaned.lastIndexOf('.') ? ',' : '.';
  const thousandsSeparator = decimalSeparator === ',' ? '.' : ',';
  const withoutThousands = cleaned.replaceAll(thousandsSeparator, '');
  if (!withoutThousands.includes(decimalSeparator)) return withoutThousands;
  const parts = withoutThousands.split(decimalSeparator);
  const decimalPart = parts.pop() ?? '';
  if (decimalPart.length === 3) return `${parts.join('')}${decimalPart}`;
  return `${parts.join('')}.${decimalPart}`;
}

function normalizeHeader(value: unknown): string {
  return cellText(value)
    .toLocaleLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9 ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

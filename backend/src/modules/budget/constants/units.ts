export const UNITS = [
  'u',
  'un',
  'und',
  'unidad',
  'm',
  'm2',
  'm3',
  'kg',
  'g',
  'lb',
  'qq',
  'ton',
  'l',
  'lt',
  'gal',
  'saco',
  'h',
  'hr',
  'jornal',
  'dia',
  'mes',
  'punto',
  'viaje',
  'global',
] as const;

const UNIT_ALIASES: Record<string, string> = {
  'm²': 'm2',
  'm³': 'm3',
  unidad: 'und',
  unidades: 'und',
};

export function normalizeUnit(value: string): string {
  const normalized = value.trim().toLocaleLowerCase();
  return UNIT_ALIASES[normalized] ?? normalized;
}

export function isValidUnit(value: string): boolean {
  return UNITS.includes(normalizeUnit(value) as (typeof UNITS)[number]);
}

import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { fontSize, radius, spacing, useThemeColors, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import { DateFilterChip } from '@/modules/progress/components/DateFilterChip';
import { ChipSelect } from '@/shared/components/ChipSelect';
import type { ProgressEntryFilters } from '@/modules/progress/interfaces/progress-entry.interface';
import type { ProgressFilterOptions } from '@/modules/progress/interfaces/progress-filter-options.interface';

interface ProgressFiltersBarProps {
  filters: ProgressEntryFilters;
  options: ProgressFilterOptions;
  onChange: (filters: ProgressEntryFilters) => void;
}

export function ProgressFiltersBar({ filters, options, onChange }: ProgressFiltersBarProps) {
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const [isExpanded, setIsExpanded] = useState(false);
  const activeCount = countActiveFilters(filters);
  // Con una categoría elegida, el filtro de rubro ofrece solo los rubros de esa categoría.
  const budgetItems = options.budgetItems.filter(
    (item) => !filters.categoryId || item.categoryId === filters.categoryId,
  );

  return (
    <View style={styles.container}>
      <View style={styles.heading}>
        <Pressable
          onPress={() => setIsExpanded((expanded) => !expanded)}
          accessibilityRole="button"
          accessibilityState={{ expanded: isExpanded }}
          accessibilityLabel={activeCount ? `${activeCount} filtros activos` : 'Filtrar avances'}
          style={styles.toggle}
        >
          <SymbolView name={{ ios: 'line.3.horizontal.decrease', android: 'filter_list', web: 'filter_list' }} tintColor={colors.primary} size={18} />
          <Text style={styles.title}>{activeCount === 1 ? '1 filtro activo' : activeCount > 1 ? `${activeCount} filtros activos` : 'Filtrar avances'}</Text>
          <SymbolView name={{ ios: isExpanded ? 'chevron.up' : 'chevron.down', android: isExpanded ? 'expand_less' : 'expand_more', web: isExpanded ? 'expand_less' : 'expand_more' }} tintColor={colors.muted} size={18} />
        </Pressable>
        {activeCount > 0 && (
          <Pressable onPress={() => onChange({})} accessibilityRole="button" accessibilityLabel="Quitar todos los filtros" style={styles.clearButton}>
            <Text style={styles.clearLabel}>Limpiar</Text>
          </Pressable>
        )}
      </View>
      {isExpanded && (
        <>
          <Text style={styles.hint}>Los resultados se actualizan al elegir cada filtro.</Text>
          <View style={styles.filters}>
            <View style={styles.filter}>
              <DateFilterChip from={filters.from} to={filters.to} onChange={(range) => onChange({ ...filters, ...range })} />
            </View>
            <View style={styles.filter}>
              <ChipSelect
                placeholder="Categoría"
                options={options.categories.map((category) => ({ value: category.id, label: category.name }))}
                value={filters.categoryId}
                onChange={(categoryId) => onChange({ ...filters, categoryId, budgetItemId: undefined })}
              />
            </View>
            <View style={styles.filter}>
              <ChipSelect
                placeholder="Rubro"
                options={budgetItems.map((item) => ({ value: item.id, label: item.description }))}
                value={filters.budgetItemId}
                onChange={(budgetItemId) => onChange({ ...filters, budgetItemId })}
              />
            </View>
            {options.authors && (
              <View style={styles.filter}>
                <ChipSelect
                  placeholder="Registrado por"
                  options={options.authors.map((author) => ({ value: author.id, label: author.fullName }))}
                  value={filters.recordedById}
                  onChange={(recordedById) => onChange({ ...filters, recordedById })}
                />
              </View>
            )}
          </View>
        </>
      )}
    </View>
  );
}

function countActiveFilters(filters: ProgressEntryFilters): number {
  return [filters.from || filters.to, filters.categoryId, filters.budgetItemId, filters.recordedById]
    .filter(Boolean).length;
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    container: { paddingVertical: spacing.sm, borderBottomWidth: 1, borderBottomColor: colors.border },
    heading: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    toggle: { flex: 1, minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    title: { flex: 1, color: colors.text, fontSize: fontSize.label, fontWeight: '600' },
    clearButton: { minHeight: 44, justifyContent: 'center', paddingHorizontal: spacing.sm },
    clearLabel: { color: colors.primary, fontSize: fontSize.caption, fontWeight: '600' },
    hint: { color: colors.muted, fontSize: fontSize.caption, paddingTop: spacing.xs },
    filters: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, paddingTop: spacing.sm },
    filter: { minWidth: 0, flexGrow: 1, flexBasis: '46%' },
  });
}

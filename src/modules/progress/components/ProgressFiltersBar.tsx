import { StyleSheet, View } from 'react-native';

import { spacing } from '@/lib/theme';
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
  // Con una categoría elegida, el filtro de rubro ofrece solo los rubros de esa categoría.
  const budgetItems = options.budgetItems.filter(
    (item) => !filters.categoryId || item.categoryId === filters.categoryId,
  );

  return (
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
  );
}

const styles = StyleSheet.create({
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, paddingVertical: spacing.sm },
  filter: { minWidth: 0, flexGrow: 1, flexBasis: '46%' },
});

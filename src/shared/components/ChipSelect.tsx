import { useState } from 'react';
import { FlatList, Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { fontSize, radius, spacing, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';

interface ChipOption {
  value: string;
  label: string;
}

interface ChipSelectProps {
  placeholder: string;
  options: ChipOption[];
  value?: string;
  onChange: (value?: string) => void;
  clearLabel?: string;
}

// Chip que abre una lista para elegir una opción o quitar el filtro.
export function ChipSelect({ placeholder, options, value, onChange, clearLabel = 'Todos' }: ChipSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const styles = useThemedStyles(createStyles);
  const selected = options.find((option) => option.value === value);

  const choose = (next?: string) => {
    onChange(next);
    setIsOpen(false);
  };

  return (
    <>
      <Pressable onPress={() => setIsOpen(true)} style={[styles.chip, selected && styles.chipActive]}>
        <Text numberOfLines={1} style={[styles.chipLabel, selected && styles.chipLabelActive]}>
          {selected?.label ?? placeholder} ▾
        </Text>
      </Pressable>
      <Modal visible={isOpen} transparent animationType="slide" onRequestClose={() => setIsOpen(false)}>
        <Pressable style={styles.backdrop} onPress={() => setIsOpen(false)} />
        <View style={styles.sheet}>
          <Text style={styles.title}>{placeholder}</Text>
          <FlatList
            data={[{ value: '', label: clearLabel }, ...options]}
            keyExtractor={(option) => option.value || 'all'}
            renderItem={({ item }) => (
              <Pressable onPress={() => choose(item.value || undefined)} style={styles.option}>
                <Text style={[styles.optionLabel, item.value === (value ?? '') && styles.optionActive]}>{item.label}</Text>
              </Pressable>
            )}
          />
        </View>
      </Modal>
    </>
  );
}

const SHEET_MAX_HEIGHT = '60%';
const BACKDROP_OPACITY = 0.3;

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    chip: {
      maxWidth: 200,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.surface,
    },
    chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
    chipLabel: { fontSize: fontSize.label, color: colors.muted },
    chipLabelActive: { color: colors.onPrimary },
    backdrop: { flex: 1, backgroundColor: colors.backdrop, opacity: BACKDROP_OPACITY },
    sheet: { maxHeight: SHEET_MAX_HEIGHT, backgroundColor: colors.surface, padding: spacing.lg, gap: spacing.sm },
    title: { fontSize: fontSize.section, fontWeight: '600', color: colors.text },
    option: { paddingVertical: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.border },
    optionLabel: { color: colors.text },
    optionActive: { color: colors.primary, fontWeight: '600' },
  });
}

import { Pressable, StyleSheet, Text, View } from 'react-native';

import { fontSize, radius, spacing, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import type { ProjectStatus } from '@/modules/projects/interfaces/project.interface';

const TABS: { label: string; value: ProjectStatus }[] = [
  { label: 'En progreso', value: 'in_progress' },
  { label: 'Finalizadas', value: 'completed' },
  { label: 'Archivadas', value: 'archived' },
];

interface StatusTabsProps {
  value: ProjectStatus;
  onChange: (status: ProjectStatus) => void;
}

export function StatusTabs({ value, onChange }: StatusTabsProps) {
  const styles = useThemedStyles(createStyles);
  return (
    <View style={styles.row}>
      {TABS.map((tab) => {
        const active = tab.value === value;
        return (
          <Pressable
            key={tab.value}
            onPress={() => onChange(tab.value)}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            style={[styles.tab, active ? styles.tabActive : styles.tabInactive]}
          >
            <Text style={[styles.label, active ? styles.labelActive : styles.labelInactive]}>
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    row: {
      flexDirection: 'row',
      gap: spacing.sm,
      marginVertical: spacing.md,
    },
    tab: {
      minHeight: 48,
      paddingHorizontal: spacing.md,
      borderRadius: radius.sm,
      borderWidth: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },
    tabActive: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    tabInactive: {
      backgroundColor: 'transparent',
      borderColor: 'transparent',
    },
    label: {
      fontSize: fontSize.body,
      fontWeight: '500',
    },
    labelActive: {
      color: colors.onPrimary,
    },
    labelInactive: {
      color: colors.muted,
    },
  });
}

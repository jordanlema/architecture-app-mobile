import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';

import { fontSize, spacing, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import type { ProjectTab, ProjectTabKey } from '@/modules/projects/constants/project-tabs.constants';

interface ProjectTabsProps {
  tabs: ProjectTab[];
  activeKey: ProjectTabKey;
  onChange: (key: ProjectTabKey) => void;
}

export function ProjectTabs({ tabs, activeKey, onChange }: ProjectTabsProps) {
  const styles = useThemedStyles(createStyles);
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
      {tabs.map((tab) => {
        const isActive = tab.key === activeKey;
        return (
          <Pressable
            key={tab.key}
            disabled={!tab.isAvailable}
            onPress={() => onChange(tab.key)}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive, disabled: !tab.isAvailable }}
            style={[styles.tab, isActive && styles.tabActive]}
          >
            <Text style={[styles.label, isActive && styles.labelActive, !tab.isAvailable && styles.labelDisabled]}>
              {tab.label}
            </Text>
            {!tab.isAvailable && <Text style={styles.soon}>Pronto</Text>}
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    row: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: colors.border },
    tab: { minWidth: 76, minHeight: 48, alignItems: 'center', justifyContent: 'center', paddingHorizontal: spacing.sm, paddingVertical: spacing.sm, borderBottomWidth: 2, borderBottomColor: 'transparent' },
    tabActive: { borderBottomColor: colors.primary },
    label: { fontSize: fontSize.body, fontWeight: '500', color: colors.muted },
    labelActive: { color: colors.primary },
    labelDisabled: { opacity: 0.5 },
    soon: { fontSize: fontSize.caption, color: colors.muted },
  });
}

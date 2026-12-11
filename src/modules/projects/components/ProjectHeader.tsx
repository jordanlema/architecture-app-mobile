import { Pressable, StyleSheet, Text, View } from 'react-native';

import { fontSize, hitSlop, spacing, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import { BackButton } from '@/shared/components/BackButton';

interface ProjectHeaderProps {
  name: string;
  location: string;
  onBack: () => void;
  onOpenInfo?: () => void;
}

export function ProjectHeader({ name, location, onBack, onOpenInfo }: ProjectHeaderProps) {
  const styles = useThemedStyles(createStyles);
  return (
    <View style={styles.header}>
      <BackButton onPress={onBack} />
      <View style={styles.titles}>
        <Text style={styles.name}>{name}</Text>
        <Text style={styles.location}>{location}</Text>
      </View>
      {onOpenInfo && (
        <Pressable onPress={onOpenInfo} hitSlop={hitSlop} accessibilityLabel="Información de la obra">
          <Text style={styles.menu}>⋯</Text>
        </Pressable>
      )}
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    header: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md, paddingBottom: spacing.md },
    titles: { flex: 1, gap: spacing.xs },
    name: { fontSize: fontSize.title, fontWeight: '600', color: colors.text},
    location: { color: colors.muted },
    menu: { fontSize: fontSize.title, fontWeight: '700', color: colors.muted },
  });
}

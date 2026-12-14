import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { fontSize, hitSlop, spacing, useThemeColors, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import { BackButton } from '@/shared/components/BackButton';

interface ProjectHeaderProps {
  name: string;
  location: string;
  onBack: () => void;
  onOpenInfo?: () => void;
  onOpenMap?: () => void;
}

export function ProjectHeader({ name, location, onBack, onOpenInfo, onOpenMap }: ProjectHeaderProps) {
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  return (
    <View style={styles.header}>
      <BackButton onPress={onBack} />
      <View style={styles.titles}>
        <Text style={styles.name} numberOfLines={1}>{name}</Text>
        <Text style={styles.location}>{location}</Text>
        {onOpenMap && (
          <Pressable onPress={onOpenMap} accessibilityRole="link" accessibilityLabel="Ver ubicación de la obra en el mapa">
            <Text style={styles.mapLink}>Ver ubicación en el mapa</Text>
          </Pressable>
        )}
      </View>
      {onOpenInfo && (
        <Pressable
          onPress={onOpenInfo}
          hitSlop={hitSlop}
          accessibilityRole="button"
          accessibilityLabel="Información de la obra"
          style={styles.menuButton}
        >
          <SymbolView name={{ ios: 'ellipsis', android: 'more_horiz', web: 'more_horiz' }} tintColor={colors.muted} size={20} />
        </Pressable>
      )}
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    header: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingBottom: spacing.md },
    titles: { flex: 1, gap: spacing.xs },
    name: { fontSize: fontSize.section, fontWeight: '700', color: colors.text },
    location: { color: colors.muted, fontSize: fontSize.caption },
    mapLink: { color: colors.primary, fontSize: fontSize.caption, fontWeight: '600' },
    menuButton: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  });
}

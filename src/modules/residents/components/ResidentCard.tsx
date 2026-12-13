import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { formatDateTime } from '@/lib/format';
import { fontSize, radius, spacing, useThemeColors, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import type { Resident } from '@/modules/residents/interfaces/resident.interface';

interface ResidentCardProps {
  resident: Resident;
  onPress: (residentId: string) => void;
}

export function ResidentCard({ resident, onPress }: ResidentCardProps) {
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const projectNames = resident.projects.map((project) => project.name).join(', ');
  const initials = getInitials(resident.fullName);

  return (
    <Pressable onPress={() => onPress(resident.id)} style={styles.card} accessibilityRole="button" accessibilityLabel={`Ver actividad de ${resident.fullName}`}>
      <View style={styles.header}>
        <View style={styles.avatar}><Text style={styles.initials}>{initials}</Text></View>
        <View style={styles.identity}>
          <Text style={styles.name} numberOfLines={1}>{resident.fullName}</Text>
          <Text style={styles.caption} numberOfLines={1}>{resident.email}</Text>
        </View>
        <SymbolView name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }} tintColor={colors.muted} size={16} />
      </View>
      <Text style={styles.body} numberOfLines={2}>{projectNames ? `Obras: ${projectNames}` : 'Sin obra asignada'}</Text>
      <Text style={styles.caption}>
        {resident.lastProgressAt ? `Último avance: ${formatDateTime(resident.lastProgressAt)}` : 'Sin avances registrados'}
      </Text>
    </Pressable>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    card: {
      padding: spacing.md,
      gap: spacing.xs,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: radius.lg,
      backgroundColor: colors.surface,
    },
    header: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    avatar: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primarySurface },
    initials: { color: colors.primary, fontSize: fontSize.caption, fontWeight: '600' },
    identity: { flex: 1, gap: spacing.xs },
    name: { fontSize: fontSize.bodyLg, fontWeight: '600', color: colors.text },
    body: { color: colors.text },
    caption: { color: colors.muted, fontSize: fontSize.caption },
  });
}

function getInitials(fullName: string) {
  return fullName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');
}

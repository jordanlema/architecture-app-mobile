import { StyleSheet, Text, View } from 'react-native';

import { fontSize, radius, spacing, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';

interface ProfileDetailsProps {
  fullName: string;
  email: string;
  roleLabels: string[];
}

const AVATAR_SIZE = 72;

const initialsOf = (fullName: string): string =>
  fullName.split(' ').filter(Boolean).slice(0, 2).map((word) => word[0]?.toUpperCase()).join('');

export function ProfileDetails({ fullName, email, roleLabels }: ProfileDetailsProps) {
  const styles = useThemedStyles(createStyles);
  return (
    <View style={styles.card}>
      <View style={styles.avatar}>
        <Text style={styles.initials}>{initialsOf(fullName)}</Text>
      </View>
      <Text style={styles.name}>{fullName}</Text>
      <Text style={styles.caption}>{email}</Text>
      <View style={styles.roles}>
        {roleLabels.map((label) => (
          <Text key={label} style={styles.role}>{label}</Text>
        ))}
      </View>
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    card: { alignItems: 'center', gap: spacing.sm, padding: spacing.lg, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md },
    avatar: {
      width: AVATAR_SIZE, height: AVATAR_SIZE, borderRadius: AVATAR_SIZE / 2,
      backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center',
    },
    initials: { color: colors.onPrimary, fontSize: fontSize.title, fontWeight: '600' },
    name: { fontSize: fontSize.section, fontWeight: '600', color: colors.text },
    caption: { color: colors.muted },
    roles: { flexDirection: 'row', gap: spacing.sm },
    role: {
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.xs,
      borderRadius: radius.md,
      backgroundColor: colors.track,
      color: colors.text,
      fontSize: fontSize.caption,
    },
  });
}

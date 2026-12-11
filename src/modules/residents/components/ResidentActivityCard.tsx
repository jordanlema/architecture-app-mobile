import { StyleSheet, Text, View } from 'react-native';

import { formatDateTime, formatQuantity } from '@/lib/format';
import { fontSize, radius, spacing, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import type { ResidentActivity } from '@/modules/residents/interfaces/resident.interface';

interface ResidentActivityCardProps {
  activity: ResidentActivity;
}

export function ResidentActivityCard({ activity }: ResidentActivityCardProps) {
  const styles = useThemedStyles(createStyles);
  return (
    <View style={styles.card}>
      <Text style={styles.caption}>{activity.project.name}</Text>
      <Text style={styles.title}>{activity.budgetItem.description}</Text>
      <Text style={styles.body}>{formatQuantity(activity.quantity)} {activity.budgetItem.unit}</Text>
      {activity.notes && <Text style={styles.body}>{activity.notes}</Text>}
      <Text style={styles.caption}>{formatDateTime(activity.recordedAt)}</Text>
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    card: { padding: spacing.md, gap: spacing.xs, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, backgroundColor: colors.surface },
    title: { fontWeight: '600', color: colors.text },
    body: { color: colors.text },
    caption: { color: colors.muted, fontSize: fontSize.caption },
  });
}

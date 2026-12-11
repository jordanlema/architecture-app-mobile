import { StyleSheet, Text } from 'react-native';

import { formatCalendarDate } from '@/lib/format';
import { fontSize, radius, spacing, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';

interface ProjectNotStartedNoticeProps {
  startDate: string;
}

// Reemplaza el botón de registrar mientras la obra no empieza: el servidor rechazaría esos avances.
export function ProjectNotStartedNotice({ startDate }: ProjectNotStartedNoticeProps) {
  const styles = useThemedStyles(createStyles);
  return (
    <Text style={styles.notice}>
      La obra empieza el {formatCalendarDate(startDate)}. Desde esa fecha podrás registrar avances.
    </Text>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    notice: {
      backgroundColor: colors.warningBackground,
      color: colors.warningText,
      fontSize: fontSize.caption,
      padding: spacing.sm,
      borderRadius: radius.sm,
    },
  });
}

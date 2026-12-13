import { StyleSheet, View } from 'react-native';

import { radius, useThemeColors, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';

interface ProgressBarProps {
  percent: number;
  tone?: 'active' | 'complete';
}

const BAR_HEIGHT = 5;
const FULL_PERCENT = 100;

export function ProgressBar({ percent, tone }: ProgressBarProps) {
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const isOver = percent > FULL_PERCENT;
  const toneColors = { active: colors.progress, complete: colors.success };
  const width = `${Math.max(0, Math.min(percent, FULL_PERCENT))}%` as const;

  return (
    <View style={styles.track}>
      <View
        style={[
          styles.fill,
          { width, backgroundColor: isOver ? colors.danger : tone ? toneColors[tone] : colors.success },
        ]}
      />
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    track: { height: BAR_HEIGHT, borderRadius: radius.md, backgroundColor: colors.track, overflow: 'hidden' },
    fill: { height: BAR_HEIGHT },
  });
}

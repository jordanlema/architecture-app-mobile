import { Image } from 'expo-image';
import type { ImageSource } from 'expo-image';
import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { fontSize, hitSlop, radius, spacing, useThemeColors, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';

interface Thumbnail {
  key: string;
  source: ImageSource;
}

interface PhotoThumbnailsProps {
  photos: Thumbnail[];
  size?: number;
  canAdd?: boolean;
  onAdd?: () => void;
  onRemove?: (key: string) => void;
}

export function PhotoThumbnails({ photos, size = 88, canAdd = false, onAdd, onRemove }: PhotoThumbnailsProps) {
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const box = { width: size, height: size };

  return (
    <View style={styles.row}>
      {photos.map((photo) => (
        <View key={photo.key} style={box}>
          <Image source={photo.source} style={[styles.image, box]} contentFit="cover" transition={150} />
          {onRemove && (
            <Pressable
              accessibilityLabel="Quitar foto"
              accessibilityRole="button"
              onPress={() => onRemove(photo.key)}
              style={styles.remove}
              hitSlop={hitSlop}
            >
              <SymbolView name={{ ios: 'xmark', android: 'close', web: 'close' }} tintColor={colors.onPrimary} size={12} />
            </Pressable>
          )}
        </View>
      ))}
      {canAdd && onAdd && (
        <Pressable accessibilityLabel="Agregar foto" accessibilityRole="button" onPress={onAdd} style={[styles.add, box]}>
          <SymbolView name={{ ios: 'plus', android: 'add', web: 'add' }} tintColor={colors.muted} size={20} />
          <Text style={styles.caption}>Foto</Text>
        </Pressable>
      )}
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
    image: { borderRadius: radius.md, backgroundColor: colors.track },
    remove: {
      position: 'absolute',
      top: spacing.xs,
      right: spacing.xs,
      width: REMOVE_CONTROL_SIZE,
      height: REMOVE_CONTROL_SIZE,
      borderRadius: REMOVE_CONTROL_SIZE / 2,
      backgroundColor: 'rgba(0,0,0,0.6)', alignItems: 'center', justifyContent: 'center',
    },
    add: {
      borderWidth: 1, borderStyle: 'dashed', borderColor: colors.muted, borderRadius: radius.md,
      alignItems: 'center', justifyContent: 'center',
    },
    addText: { fontSize: fontSize.title, color: colors.muted },
    caption: { fontSize: fontSize.caption, color: colors.muted },
  });
}

const REMOVE_CONTROL_SIZE = 32;

import { Image } from 'expo-image';
import type { ImageSource } from 'expo-image';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { fontSize, radius, spacing, useThemedStyles } from '@/lib/theme';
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
              onPress={() => onRemove(photo.key)}
              style={styles.remove}
              hitSlop={8}
            >
              <Text style={styles.removeText}>✕</Text>
            </Pressable>
          )}
        </View>
      ))}
      {canAdd && onAdd && (
        <Pressable accessibilityLabel="Agregar foto" onPress={onAdd} style={[styles.add, box]}>
          <Text style={styles.addText}>+</Text>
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
      position: 'absolute', top: spacing.xs, right: spacing.xs, width: 24, height: 24, borderRadius: 12,
      backgroundColor: 'rgba(0,0,0,0.6)', alignItems: 'center', justifyContent: 'center',
    },
    removeText: { color: colors.onPrimary, fontSize: fontSize.caption, fontWeight: '700' },
    add: {
      borderWidth: 1, borderStyle: 'dashed', borderColor: colors.muted, borderRadius: radius.md,
      alignItems: 'center', justifyContent: 'center',
    },
    addText: { fontSize: fontSize.title, color: colors.muted },
    caption: { fontSize: fontSize.caption, color: colors.muted },
  });
}

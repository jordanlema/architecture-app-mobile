import { StyleSheet, Text, View } from 'react-native';

import type { LocalPhoto } from '@/lib/media/local-photo.interface';
import { fontSize, spacing, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import { PhotoThumbnails } from '@/shared/components/PhotoThumbnails';
import { usePhotoPicker } from '@/shared/hooks/usePhotoPicker';

interface PhotoAttachmentsFieldProps {
  photos: LocalPhoto[];
  maxPhotos: number;
  label: string;
  permissionMessage?: string;
  onChange: (photos: LocalPhoto[]) => void;
}

export function PhotoAttachmentsField({ photos, maxPhotos, label, permissionMessage, onChange }: PhotoAttachmentsFieldProps) {
  const styles = useThemedStyles(createStyles);
  const pick = usePhotoPicker((picked) => onChange([...photos, ...picked]), permissionMessage);

  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label} ({photos.length}/{maxPhotos})</Text>
      <PhotoThumbnails
        photos={photos.map((photo) => ({ key: photo.uri, source: { uri: photo.uri } }))}
        canAdd={photos.length < maxPhotos}
        onAdd={() => void pick(maxPhotos - photos.length)}
        onRemove={(uri) => onChange(photos.filter((photo) => photo.uri !== uri))}
      />
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    field: { gap: spacing.sm },
    label: { fontSize: fontSize.label, color: colors.muted },
  });
}

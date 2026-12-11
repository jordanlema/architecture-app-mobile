import { StyleSheet, Text, View } from 'react-native';

import { fontSize, spacing, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import { PhotoThumbnails } from '@/modules/progress/components/PhotoThumbnails';
import { MAX_PROGRESS_PHOTOS } from '@/modules/progress/constants/progress.constants';
import { usePhotoPicker } from '@/modules/progress/hooks/usePhotoPicker';
import type { LocalPhoto } from '@/lib/media/local-photo.interface';

interface NewPhotosFieldProps {
  photos: LocalPhoto[];
  onChange: (photos: LocalPhoto[]) => void;
}

export function NewPhotosField({ photos, onChange }: NewPhotosFieldProps) {
  const styles = useThemedStyles(createStyles);
  const pick = usePhotoPicker((picked) => onChange([...photos, ...picked]));

  return (
    <View style={styles.field}>
      <Text style={styles.label}>Fotos (opcional, hasta {MAX_PROGRESS_PHOTOS})</Text>
      <PhotoThumbnails
        photos={photos.map((photo) => ({ key: photo.uri, source: { uri: photo.uri } }))}
        canAdd={photos.length < MAX_PROGRESS_PHOTOS}
        onAdd={() => void pick(MAX_PROGRESS_PHOTOS - photos.length)}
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

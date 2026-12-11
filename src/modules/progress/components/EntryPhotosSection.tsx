import { StyleSheet, Text, View } from 'react-native';

import { useApiImageSource } from '@/lib/api/useApiImageSource';
import { fontSize, spacing, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import { PhotoThumbnails } from '@/modules/progress/components/PhotoThumbnails';
import { MAX_PROGRESS_PHOTOS } from '@/modules/progress/constants/progress.constants';
import { usePhotoPicker } from '@/modules/progress/hooks/usePhotoPicker';
import type { LocalPhoto } from '@/lib/media/local-photo.interface';
import type { ProgressEntry } from '@/modules/progress/interfaces/progress-entry.interface';

interface EntryPhotosSectionProps {
  savedPhotos: ProgressEntry['photos'];
  newPhotos: LocalPhoto[];
  freeSlots: number;
  onAdd: (photos: LocalPhoto[]) => void;
  onRemoveSaved: (photoId: string) => void;
  onRemoveNew: (uri: string) => void;
}

// Los cambios quedan en memoria hasta "Guardar cambios"; "Cancelar" los descarta.
export function EntryPhotosSection({
  savedPhotos,
  newPhotos,
  freeSlots,
  onAdd,
  onRemoveSaved,
  onRemoveNew,
}: EntryPhotosSectionProps) {
  const styles = useThemedStyles(createStyles);
  const toSource = useApiImageSource();
  const pick = usePhotoPicker(onAdd);
  const savedIds = new Set(savedPhotos.map((photo) => photo.id));
  const thumbnails = [
    ...savedPhotos.map((photo) => ({ key: photo.id, source: toSource(photo.url) })),
    ...newPhotos.map((photo) => ({ key: photo.uri, source: { uri: photo.uri } })),
  ];

  return (
    <View style={styles.section}>
      <Text style={styles.label}>Fotos ({thumbnails.length}/{MAX_PROGRESS_PHOTOS})</Text>
      <PhotoThumbnails
        photos={thumbnails}
        canAdd={freeSlots > 0}
        onAdd={() => void pick(freeSlots)}
        onRemove={(key) => (savedIds.has(key) ? onRemoveSaved(key) : onRemoveNew(key))}
      />
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    section: { gap: spacing.sm },
    label: { fontSize: fontSize.label, color: colors.muted },
  });
}

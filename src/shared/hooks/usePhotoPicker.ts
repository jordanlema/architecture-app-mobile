import { Alert } from 'react-native';

import { pickPhotos } from '@/lib/media/pick-photos';
import type { LocalPhoto } from '@/lib/media/local-photo.interface';

const DENIED_TITLE = 'Sin permiso de galería';
const DEFAULT_DENIED_MESSAGE = 'Activa el permiso de fotos en los ajustes del teléfono para adjuntarlas al avance.';

export function usePhotoPicker(
  onPicked: (photos: LocalPhoto[]) => void,
  deniedMessage = DEFAULT_DENIED_MESSAGE,
) {
  return async (limit: number) => {
    const result = await pickPhotos(limit);
    if (result.status === 'denied') Alert.alert(DENIED_TITLE, deniedMessage);
    if (result.status === 'picked') onPicked(result.photos);
  };
}

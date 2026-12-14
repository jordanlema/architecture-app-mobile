import type { LocalPhoto } from '@/lib/media/local-photo.interface';
import { MAX_PROGRESS_PHOTOS } from '@/modules/progress/constants/progress.constants';
import { PhotoAttachmentsField } from '@/shared/components/PhotoAttachmentsField';

interface NewPhotosFieldProps {
  photos: LocalPhoto[];
  onChange: (photos: LocalPhoto[]) => void;
}

export function NewPhotosField({ photos, onChange }: NewPhotosFieldProps) {
  return <PhotoAttachmentsField photos={photos} maxPhotos={MAX_PROGRESS_PHOTOS} label="Fotos (opcional)" onChange={onChange} />;
}

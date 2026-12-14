// Peticiones que suben archivos (fotos, Excel) como FormData.
export const MULTIPART_HEADERS = { 'Content-Type': 'multipart/form-data' } as const;

type MultipartValue = string | number | string[] | undefined;

// React Native sube un archivo a partir de { uri, name, type } en lugar de un Blob; el tipo de FormData no lo describe.
export function toUploadFile(uri: string, name: string, type: string): Blob {
  return { uri, name, type } as unknown as Blob;
}

export function toMultipartFormData(fields: Record<string, MultipartValue>, photoUris: string[]): FormData {
  const formData = new FormData();
  Object.entries(fields).forEach(([key, value]) => {
    if (value === undefined) return;
    const values = Array.isArray(value) ? value : [value];
    values.forEach((item) => formData.append(key, String(item)));
  });
  photoUris.forEach((uri, index) => {
    formData.append('photos', toUploadFile(uri, `photo-${index + 1}.jpg`, 'image/jpeg'));
  });
  return formData;
}

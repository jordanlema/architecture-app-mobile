import { getCurrentProjectLocation, reverseGeocodeProjectLocation } from '@/modules/projects/services/project-location.service';

export function useProjectLocation() {
  return {
    getCurrentLocation: getCurrentProjectLocation,
    resolveAddress: reverseGeocodeProjectLocation,
  };
}

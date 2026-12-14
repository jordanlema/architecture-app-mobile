import * as Location from 'expo-location';

import { getCurrentCoordinates } from '@/lib/location';
import type { Coordinates } from '@/lib/location';

export type CurrentProjectLocationResult =
  | { status: 'captured'; coordinates: Coordinates; address: string | null }
  | { status: 'denied' | 'unavailable' };

export async function getCurrentProjectLocation(): Promise<CurrentProjectLocationResult> {
  try {
    const result = await getCurrentCoordinates();
    if (result.status !== 'captured') return result;
    const address = await reverseGeocodeProjectLocation(result.coordinates);
    return { ...result, address };
  } catch {
    return { status: 'unavailable' };
  }
}

export async function reverseGeocodeProjectLocation(coordinates: Coordinates): Promise<string | null> {
  try {
    const permission = await Location.requestForegroundPermissionsAsync();
    if (!permission.granted) return null;
    const [address] = await Location.reverseGeocodeAsync(coordinates);
    return formatAddress(address);
  } catch {
    return null;
  }
}

function formatAddress(address: Location.LocationGeocodedAddress | undefined): string | null {
  if (!address) return null;
  const street = [address.street, address.streetNumber].filter(Boolean).join(' ');
  const locality = address.city ?? address.subregion ?? address.region;
  const label = [street, locality, address.country].filter(Boolean).join(', ');
  return label || null;
}

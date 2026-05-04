import Geolocation from '@react-native-community/geolocation';
import { PermissionsAndroid, Platform } from 'react-native';

export type LatLng = { latitude: number; longitude: number };

/**
 * Android: request runtime permission. iOS: permission prompt appears on first location request.
 */
export async function ensureLocationPermission(): Promise<boolean> {
  if (Platform.OS !== 'android') {
    return true;
  }
  const result = await PermissionsAndroid.request(
    PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
    {
      title: 'Location permission',
      message: 'PackStride needs your location to track walks and find nearby dog-friendly places.',
      buttonPositive: 'OK',
    },
  );
  return result === PermissionsAndroid.RESULTS.GRANTED;
}

export function getCurrentPosition(options?: {
  enableHighAccuracy?: boolean;
  timeout?: number;
  maximumAge?: number;
}): Promise<LatLng> {
  return new Promise((resolve, reject) => {
    Geolocation.getCurrentPosition(
      (pos) => {
        resolve({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
        });
      },
      (err) => reject(err),
      {
        enableHighAccuracy: options?.enableHighAccuracy ?? false,
        timeout: options?.timeout ?? 12000,
        maximumAge: options?.maximumAge ?? 60000,
      },
    );
  });
}

export function watchPosition(
  onSuccess: (coords: LatLng) => void,
  onError?: (message: string) => void,
  options?: {
    enableHighAccuracy?: boolean;
    distanceFilter?: number;
    interval?: number;
  },
): number {
  return Geolocation.watchPosition(
    (pos) => {
      onSuccess({
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
      });
    },
    (err) => {
      onError?.(err.message ?? 'Location error');
    },
    {
      enableHighAccuracy: options?.enableHighAccuracy ?? true,
      distanceFilter: options?.distanceFilter ?? 8,
      interval: options?.interval ?? 5000,
    },
  );
}

export function clearWatch(watchId: number): void {
  Geolocation.clearWatch(watchId);
}

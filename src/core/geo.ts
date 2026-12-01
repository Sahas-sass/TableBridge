import type { GeoPoint } from './types';

/** Great-circle distance in km (haversine). */
export function distanceKm(a: GeoPoint, b: GeoPoint): number {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/**
 * Simulated ETA. Assumption: average night-time urban speed of 25 km/h
 * plus a 1.3x road-vs-straight-line factor. Not real routing.
 */
export function etaMinutes(km: number): number {
  return Math.max(3, Math.round(((km * 1.3) / 25) * 60));
}

export type DrawingType =
  | "pencil"
  | "line"
  | "polyline"
  | "rectangle"
  | "polygon"
  | "circle";

export interface LatLonAlt {
  lat: number;
  lon: number;
  alt?: number;
}

export interface DrawingObject {
  id: string;
  type: DrawingType;
  name: string;
  color: string;
  strokeWidth: number;
  fillOpacity: number;
  positions: LatLonAlt[];
  center?: LatLonAlt;
  radiusMeters?: number;
  createdAt: number;
}

const STORAGE_KEY = "atlas_drawings_v1";

export const drawingsService = {
  loadDrawings(): DrawingObject[] {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (!data) return [];
      return JSON.parse(data);
    } catch (e) {
      console.error("Failed to load drawings from localStorage", e);
      return [];
    }
  },

  saveDrawings(drawings: DrawingObject[]): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(drawings));
    } catch (e) {
      console.error("Failed to save drawings to localStorage", e);
    }
  },
};

/**
 * Calculates surface area of a circle given its radius in meters (in square kilometers).
 */
export function calculateCircleAreaSqKm(radiusMeters: number): number {
  const areaSqMeters = Math.PI * Math.pow(radiusMeters, 2);
  return areaSqMeters / 1_000_000;
}

/**
 * Checks if a coordinate (lat, lon) is within a circle defined by center (lat, lon) and radius in meters.
 */
export function isPointInCircle(
  pointLat: number,
  pointLon: number,
  centerLat: number,
  centerLon: number,
  radiusMeters: number
): boolean {
  const R = 6371000; // Earth radius in meters
  const dLat = ((pointLat - centerLat) * Math.PI) / 180;
  const dLon = ((pointLon - centerLon) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((centerLat * Math.PI) / 180) *
      Math.cos((pointLat * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;
  return distance <= radiusMeters;
}

/**
 * Formats radius nicely into meters or kilometers.
 */
export function formatDistance(meters: number): string {
  if (meters >= 1000) {
    return `${(meters / 1000).toFixed(2)} km`;
  }
  return `${Math.round(meters)} m`;
}

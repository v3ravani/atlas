export interface MappedEntity {
  id: string;
  name: string;
  category:
    | "Hospitals"
    | "Schools"
    | "Universities"
    | "Fire Stations"
    | "Police Stations"
    | "Pharmacies"
    | "Banks"
    | "Fuel Stations"
    | "Railway Stations"
    | "Bus Stations"
    | "Ports"
    | "Power Plants"
    | "Dams"
    | "Airports"
    | "Nuclear Facilities"
    | "Military Installations"
    | "Earthquakes"
    | "Conflict Zones"
    | "Aircraft"
    | "Satellites"
    | "Other POI";
  lat: number;
  lon: number;
  distanceKm: number;
  details?: string;
}

const OVERPASS_ENDPOINTS = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter"
];

// Memory cache for active session
const cacheMap = new Map<string, MappedEntity[]>();
const pendingPromisesMap = new Map<string, Promise<MappedEntity[]>>();

/**
 * Calculates geodesic haversine distance between two coordinates in kilometers.
 */
export function calculateHaversineDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // Radius of Earth in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Generates spatial cache key based on rounded center lat, lon, and radius.
 */
function getCacheKey(lat: number, lon: number, radiusMeters: number): string {
  const roundLat = lat.toFixed(3);
  const roundLon = lon.toFixed(3);
  const roundRadius = Math.round(radiusMeters / 250) * 250;
  return `overpass_${roundLat}_${roundLon}_${roundRadius}`;
}

export const overpassService = {
  async fetchEntitiesInRadius(
    lat: number,
    lon: number,
    radiusMeters: number
  ): Promise<MappedEntity[]> {
    // Limit max radius for Overpass query to prevent timeout (max 50km for Overpass)
    const queryRadius = Math.min(radiusMeters, 50000);
    const cacheKey = getCacheKey(lat, lon, queryRadius);

    if (cacheMap.has(cacheKey)) {
      return cacheMap.get(cacheKey)!;
    }

    // Check localStorage cache
    try {
      const stored = localStorage.getItem(cacheKey);
      if (stored) {
        const parsed: MappedEntity[] = JSON.parse(stored);
        cacheMap.set(cacheKey, parsed);
        return parsed;
      }
    } catch {
      // Ignore localStorage errors
    }

    if (pendingPromisesMap.has(cacheKey)) {
      return pendingPromisesMap.get(cacheKey)!;
    }

    const query = `
      [out:json][timeout:3];
      (
        node(around:${queryRadius},${lat},${lon})[amenity~"hospital|school|university|fire_station|police|pharmacy|bank|fuel|bus_station"];
        way(around:${queryRadius},${lat},${lon})[amenity~"hospital|school|university|fire_station|police|pharmacy|bank|fuel|bus_station"];
        node(around:${queryRadius},${lat},${lon})[railway="station"];
        node(around:${queryRadius},${lat},${lon})[power~"plant|generator"];
        way(around:${queryRadius},${lat},${lon})[power~"plant|generator"];
      );
      out center 80;
    `;

    const fetchPromise = (async (): Promise<MappedEntity[]> => {
      let data: any = null;
      for (const endpoint of OVERPASS_ENDPOINTS) {
        try {
          const controller = new AbortController();
          const timer = setTimeout(() => controller.abort(), 3000);
          const res = await fetch(endpoint, {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: `data=${encodeURIComponent(query)}`,
            signal: controller.signal,
          });
          clearTimeout(timer);
          if (res.ok) {
            data = await res.json();
            break;
          }
        } catch {
          // Try next endpoint or fallback cleanly
        }
      }

      if (!data || !Array.isArray(data.elements)) {
        return [];
      }

      const results: MappedEntity[] = [];
      const seenIds = new Set<string>();

      for (const el of data.elements) {
        const itemLat = el.lat ?? el.center?.lat;
        const itemLon = el.lon ?? el.center?.lon;
        if (itemLat === undefined || itemLon === undefined) continue;

        const uniqueId = `osm-${el.type}-${el.id}`;
        if (seenIds.has(uniqueId)) continue;
        seenIds.add(uniqueId);

        const tags = el.tags || {};
        let category: MappedEntity["category"] = "Other POI";

        if (tags.amenity === "hospital" || tags.healthcare === "hospital") {
          category = "Hospitals";
        } else if (tags.amenity === "school") {
          category = "Schools";
        } else if (tags.amenity === "university" || tags.amenity === "college") {
          category = "Universities";
        } else if (tags.amenity === "fire_station") {
          category = "Fire Stations";
        } else if (tags.amenity === "police") {
          category = "Police Stations";
        } else if (tags.amenity === "pharmacy") {
          category = "Pharmacies";
        } else if (tags.amenity === "bank") {
          category = "Banks";
        } else if (tags.amenity === "fuel") {
          category = "Fuel Stations";
        } else if (tags.railway === "station") {
          category = "Railway Stations";
        } else if (tags.amenity === "bus_station" || tags.highway === "bus_stop") {
          category = "Bus Stations";
        } else if (tags.harbour === "yes" || tags.amenity === "ferry_terminal") {
          category = "Ports";
        } else if (tags.power === "plant" || tags.power === "generator") {
          category = "Power Plants";
        } else if (tags.waterway === "dam") {
          category = "Dams";
        }

        const name =
          tags.name ||
          tags["name:en"] ||
          tags.brand ||
          tags.operator ||
          `${category.slice(0, -1)} (${el.id})`;

        const dist = calculateHaversineDistance(lat, lon, itemLat, itemLon);

        results.push({
          id: uniqueId,
          name,
          category,
          lat: itemLat,
          lon: itemLon,
          distanceKm: parseFloat(dist.toFixed(2)),
          details: tags.operator || tags.description || undefined,
        });
      }

      // Cache result
      cacheMap.set(cacheKey, results);
      try {
        localStorage.setItem(cacheKey, JSON.stringify(results));
      } catch {
        // LocalStorage full, ignore
      }

      pendingPromisesMap.delete(cacheKey);
      return results;
    })();

    pendingPromisesMap.set(cacheKey, fetchPromise);
    return fetchPromise;
  },
};

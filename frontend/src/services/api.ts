const API_BASE_URL = "http://127.0.0.1:8000/api";

export interface Satellite {
  id: string;
  name: string;
  lat: number;
  lon: number;
  alt: number;
  velocity: number;
  country: string;
  launch_year: number | null;
}

export interface SatelliteDetail extends Satellite {
  line1: string;
  line2: string;
  coverage_radius: number;
  orbit_type: string;
  inclination: number;
  orbital_period: number;
  next_pass: string;
  last_updated: string;
  apogee: number;
  perigee: number;
}

export interface SegmentedGroundTrack {
  current: [number, number, number][]; // [lon, lat, alt_meters]
  next_3h: [number, number, number][];
  outside: [number, number, number][];
}

export interface OrbitData {
  id: string;
  name: string;
  orbit_path: [number, number, number][];
  ground_track: SegmentedGroundTrack;
  coverage_radius: number;
  lat: number;
  lon: number;
  alt: number;
}

export interface Aircraft {
  id: string;
  callsign: string;
  airline: string;
  aircraft_type: string;
  registration: string;
  icao24: string;
  origin: string;
  destination: string;
  lat: number;
  lon: number;
  alt: number;  // in meters
  speed: number; // in km/h
  heading: number; // in degrees
  vertical_rate: number; // in m/s
  country: string;
  last_update: string;
}

export interface Airport {
  id: string;
  name: string;
  icao: string;
  iata: string;
  country: string;
  elevation: number; // feet
  type: string; // large_airport, medium_airport
  lat: number;
  lon: number;
}

export interface MilitaryInstallation {
  id: string;
  name: string;
  country: string;
  type: "Air Base" | "Naval Base" | "Army Base";
  lat: number;
  lon: number;
  source: string;
}

export interface NuclearFacility {
  id: string;
  name: string;
  country: string;
  type: string;
  operator: string;
  lat: number;
  lon: number;
}

export interface Earthquake {
  id: string;
  magnitude: number;
  depth: number;
  time: string;
  lat: number;
  lon: number;
  location: string;
  usgs_link: string;
}

export interface ConflictZone {
  id: string;
  region: string;
  country: string;
  type: "Conflict Zone" | "Civil War Zone";
  status: string;
  latest_update: string;
  source: string;
  lat: number;
  lon: number;
}

export interface NewsArticle {
  id: string;
  headline: string;
  source: string;
  category: string;
  time: string;
  link: string;
  thumbnail: string | null;
}

export interface LiveStatistics {
  satellites: number;
  aircraft: number;
  airports: number;
  earthquakes: number;
  conflicts: number;
  nuclear: number;
  last_update: string;
}

export interface Missile {
  id: number;
  name: string;
  country: string;
  type: string;
  range_km: number;
}

export interface Ship {
  id: string;
  name: string;
  mmsi: number;
  type: "Cargo Ship" | "Naval Vessel";
  lat: number;
  lon: number;
  speed: number;
  heading: number;
  country: string;
  destination: string;
  vessel_type_name: string;
}

export interface SearchResultItem {
  id: string;
  name: string;
  type: "Satellite" | "Aircraft" | "Airport" | "Military Installation" | "Nuclear Facility" | "Earthquake" | "Conflict Zone" | "Cctv" | "Country" | "City" | "Cargo Ship" | "Naval Vessel" | "Oil Refinery" | "Marine Route";
  lat: number;
  lon: number;
  country?: string;
  launch_year?: number | null;
  icao?: string;
  iata?: string;
  magnitude?: number;
}

export interface SearchResults {
  query: string;
  results: {
    satellites: SearchResultItem[];
    aircraft: SearchResultItem[];
    airports: SearchResultItem[];
    military: SearchResultItem[];
    nuclear: SearchResultItem[];
    earthquakes: SearchResultItem[];
    conflicts: SearchResultItem[];
    countries: SearchResultItem[];
    cities: SearchResultItem[];
  };
}

export const api = {
  async fetchSatellites(): Promise<Satellite[]> {
    const res = await fetch(`${API_BASE_URL}/satellites`);
    if (!res.ok) throw new Error("Failed to fetch satellites");
    return res.json();
  },

  async fetchSatelliteDetail(id: string, lat?: number, lon?: number): Promise<SatelliteDetail> {
    const query = lat !== undefined && lon !== undefined ? `?lat=${lat}&lon=${lon}` : "";
    const res = await fetch(`${API_BASE_URL}/satellites/${id}${query}`);
    if (!res.ok) throw new Error(`Failed to fetch details for satellite ${id}`);
    return res.json();
  },

  async fetchSatelliteOrbit(id: string): Promise<OrbitData> {
    const res = await fetch(`${API_BASE_URL}/satellites/${id}/orbit`);
    if (!res.ok) throw new Error(`Failed to fetch orbit path for satellite ${id}`);
    return res.json();
  },

  async fetchAircraft(): Promise<Aircraft[]> {
    const res = await fetch(`${API_BASE_URL}/aircraft`);
    if (!res.ok) throw new Error("Failed to fetch aircraft list");
    return res.json();
  },

  async fetchAircraftDetail(icao24: string): Promise<Aircraft> {
    const res = await fetch(`${API_BASE_URL}/aircraft/${icao24}`);
    if (!res.ok) throw new Error(`Failed to fetch details for aircraft ${icao24}`);
    return res.json();
  },

  async fetchAircraftRoute(icao24: string): Promise<[number, number, number][]> {
    const res = await fetch(`${API_BASE_URL}/aircraft/${icao24}/route`);
    if (!res.ok) throw new Error(`Failed to fetch route for aircraft ${icao24}`);
    return res.json();
  },

  async fetchAirports(): Promise<Airport[]> {
    const res = await fetch(`${API_BASE_URL}/airports`);
    if (!res.ok) throw new Error("Failed to fetch airports list");
    return res.json();
  },

  async fetchMilitary(): Promise<MilitaryInstallation[]> {
    const res = await fetch(`${API_BASE_URL}/military`);
    if (!res.ok) throw new Error("Failed to fetch military installations");
    return res.json();
  },

  async fetchNuclear(): Promise<NuclearFacility[]> {
    const res = await fetch(`${API_BASE_URL}/nuclear`);
    if (!res.ok) throw new Error("Failed to fetch nuclear facilities");
    return res.json();
  },

  async fetchEarthquakes(): Promise<Earthquake[]> {
    const res = await fetch(`${API_BASE_URL}/earthquakes`);
    if (!res.ok) throw new Error("Failed to fetch earthquakes");
    return res.json();
  },

  async fetchConflicts(): Promise<ConflictZone[]> {
    const res = await fetch(`${API_BASE_URL}/conflicts`);
    if (!res.ok) throw new Error("Failed to fetch conflict zones");
    return res.json();
  },

  async fetchMaritime(): Promise<Ship[]> {
    const res = await fetch(`${API_BASE_URL}/maritime`);
    if (!res.ok) throw new Error("Failed to fetch maritime ship positions");
    return res.json();
  },

  async fetchNews(): Promise<NewsArticle[]> {
    const res = await fetch(`${API_BASE_URL}/news`);
    if (!res.ok) throw new Error("Failed to fetch news feed");
    return res.json();
  },

  async fetchStats(): Promise<LiveStatistics> {
    const res = await fetch(`${API_BASE_URL}/stats`);
    if (!res.ok) throw new Error("Failed to fetch stats");
    return res.json();
  },

  async fetchMissiles(): Promise<Missile[]> {
    const res = await fetch(`${API_BASE_URL}/missiles`);
    if (!res.ok) throw new Error("Failed to fetch missiles list");
    return res.json();
  },

  async fetchBorders(): Promise<any> {
    const res = await fetch(`${API_BASE_URL}/borders`);
    if (!res.ok) throw new Error("Failed to fetch country borders");
    return res.json();
  },

  async search(query: string): Promise<SearchResults> {
    const res = await fetch(`${API_BASE_URL}/search?q=${encodeURIComponent(query)}`);
    if (!res.ok) throw new Error("Search request failed");
    return res.json();
  }
};

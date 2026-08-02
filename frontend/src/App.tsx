import React from "react";
import { Sidebar } from "./components/sidebar/Sidebar";
import { CesiumGlobe } from "./components/globe/CesiumGlobe";
import { useLocalStorage } from "./hooks/useLocalStorage";
import { api } from "./services/api";
import { OIL_REFINERIES, GLOBAL_TRADE_ROUTES, NAVAL_PATROL_ROUTES } from "./services/tradeRoutes";
import type {
  Satellite,
  Aircraft,
  Airport,
  MilitaryInstallation,
  NuclearFacility,
  Earthquake,
  ConflictZone,
  Ship,
  NewsArticle,
  LiveStatistics,
  SearchResultItem,
  Missile
} from "./services/api";
import {
  FiSearch, FiInfo, FiActivity, FiAlertTriangle,
  FiTrendingUp, FiShield, FiVideo, FiRss, FiTarget, FiX,
  FiEdit3, FiMapPin
} from "react-icons/fi";
import { drawingsService, calculateCircleAreaSqKm, isPointInCircle } from "./services/drawingsService";
import type { DrawingObject, DrawingType } from "./services/drawingsService";
import { tacticalMarkersService } from "./services/tacticalMarkersService";
import type { TacticalMarker, TacticalSymbolType } from "./services/tacticalMarkersService";
import { overpassService, calculateHaversineDistance } from "./services/overpassService";
import type { MappedEntity } from "./services/overpassService";
import { DrawingToolbar } from "./components/drawing/DrawingToolbar";
import { TacticalSymbolDrawer } from "./components/drawing/TacticalSymbolDrawer";
import type { AreaAnalysisData } from "./components/sidebar/AreaAnalysisPanel";
import { compileGeopoliticalDossier, getOfflineGeopoliticalDossier } from "./services/geopoliticsService";

export interface CctvLocation {
  id: string;
  name: string;
  lat: number;
  lon: number;
  type: "Chokepoint" | "Capital" | "Port";
  country: string;
  streamUrl?: string;
}

const mockCctvLocations: CctvLocation[] = [
  { id: "cctv-suez", name: "Suez Canal Cam-01", lat: 29.93, lon: 32.32, type: "Chokepoint", country: "Egypt", streamUrl: "https://www.youtube.com/embed/21X5lGlDOfg?autoplay=1&mute=1&controls=0" },
  { id: "cctv-hormuz", name: "Strait of Hormuz Intel Feed", lat: 26.60, lon: 56.40, type: "Chokepoint", country: "Oman", streamUrl: "https://www.youtube.com/embed/21X5lGlDOfg?autoplay=1&mute=1&controls=0" },
  { id: "cctv-tokyo", name: "Shibuya Crossing Live Feed", lat: 35.68, lon: 139.70, type: "Capital", country: "Japan", streamUrl: "https://www.youtube.com/embed/dZdchz1O38Y?autoplay=1&mute=1&controls=0" },
  { id: "cctv-london", name: "London Tower Bridge Cam", lat: 51.50, lon: -0.12, type: "Capital", country: "United Kingdom", streamUrl: "https://www.youtube.com/embed/5_X5yq5W5_Y?autoplay=1&mute=1&controls=0" },
  { id: "cctv-panama", name: "Panama Canal Lock Monitor", lat: 9.12, lon: -79.91, type: "Chokepoint", country: "Panama", streamUrl: "https://www.youtube.com/embed/21X5lGlDOfg?autoplay=1&mute=1&controls=0" },
  { id: "cctv-malacca", name: "Strait of Malacca Feed", lat: 1.25, lon: 103.75, type: "Chokepoint", country: "Singapore", streamUrl: "https://www.youtube.com/embed/21X5lGlDOfg?autoplay=1&mute=1&controls=0" },
  { id: "cctv-ny", name: "New York Times Square Live", lat: 40.75, lon: -73.98, type: "Capital", country: "United States", streamUrl: "https://www.youtube.com/embed/mRe-514tGMg?autoplay=1&mute=1&controls=0" },
  { id: "cctv-gibraltar", name: "Strait of Gibraltar Traffic Cam", lat: 36.14, lon: -5.35, type: "Chokepoint", country: "Spain", streamUrl: "https://www.youtube.com/embed/21X5lGlDOfg?autoplay=1&mute=1&controls=0" },
  { id: "cctv-bosporus", name: "Bosporus Strait Security Cam", lat: 41.05, lon: 29.02, type: "Chokepoint", country: "Turkey", streamUrl: "https://www.youtube.com/embed/21X5lGlDOfg?autoplay=1&mute=1&controls=0" },
  { id: "cctv-cape", name: "Cape of Good Hope Monitor", lat: -34.35, lon: 18.47, type: "Port", country: "South Africa", streamUrl: "https://www.youtube.com/embed/21X5lGlDOfg?autoplay=1&mute=1&controls=0" },
];

export function classifyAircraft(a: Aircraft): "Commercial" | "Private" | "Private Jets" | "Military" {
  const callsign = (a.callsign || "").trim().toUpperCase();
  const type = (a.aircraft_type || "").trim().toUpperCase();
  const airline = (a.airline || "").trim().toUpperCase();

  if (
    callsign.startsWith("MIL") ||
    callsign.startsWith("NAVY") ||
    callsign.startsWith("AF") ||
    callsign.startsWith("RCH") ||
    callsign.startsWith("PAT") ||
    callsign.startsWith("CNV") ||
    type.includes("F-") ||
    type.includes("F16") ||
    type.includes("F15") ||
    type.includes("F18") ||
    type.includes("F22") ||
    type.includes("F35") ||
    type.includes("C-17") ||
    type.includes("C-130") ||
    type.includes("KC-135") ||
    type.includes("C17") ||
    type.includes("C130") ||
    type.includes("KC135") ||
    type.includes("B-52") ||
    type.includes("P-8") ||
    type.includes("T-38") ||
    airline.includes("MILITARY") ||
    airline.includes("AIR FORCE") ||
    airline.includes("NAVY")
  ) {
    return "Military";
  }

  if (
    type.includes("GLF") ||
    type.includes("GLEX") ||
    type.includes("CL60") ||
    type.includes("C560") ||
    type.includes("LJ") ||
    type.includes("FA50") ||
    type.includes("FA7X") ||
    type.includes("E55P") ||
    type.includes("JET") ||
    type.includes("BUSINESS")
  ) {
    return "Private Jets";
  }

  if (
    airline.length > 0 &&
    !airline.includes("PRIVATE") &&
    !airline.includes("GENERAL")
  ) {
    return "Commercial";
  }

  return "Private";
}

export function classifySatellite(s: Satellite): "Communication" | "GPS" | "Spy" | "Scientific" {
  const name = (s.name || "").toUpperCase();
  if (name.includes("GPS") || name.includes("BEIDOU") || name.includes("GALILEO") || name.includes("GLONASS") || name.includes("NAV")) {
    return "GPS";
  }
  if (name.includes("USA") || name.includes("KH-") || name.includes("NROL") || name.includes("LACROSSE") || name.includes("ONYX")) {
    return "Spy";
  }
  if (name.includes("STARLINK") || name.includes("ONEWEB") || name.includes("SAT") || name.includes("COMSAT") || name.includes("INTELSAT")) {
    return "Communication";
  }
  return "Scientific";
}

function App() {
  // Datasets State
  const [satellites, setSatellites] = React.useState<Satellite[]>([]);
  const [aircraft, setAircraft] = React.useState<Aircraft[]>([]);
  const [airports, setAirports] = React.useState<Airport[]>([]);
  const [military, setMilitary] = React.useState<MilitaryInstallation[]>([]);
  const [nuclear, setNuclear] = React.useState<NuclearFacility[]>([]);
  const [earthquakes, setEarthquakes] = React.useState<Earthquake[]>([]);
  const [conflicts, setConflicts] = React.useState<ConflictZone[]>([]);
  const [ships, setShips] = React.useState<Ship[]>([]);

  // Missile Simulation State
  const [missiles, setMissiles] = React.useState<Missile[]>([]);
  const [isMissileModalOpen, setIsMissileModalOpen] = React.useState(false);
  const [selectedSimMissile, setSelectedSimMissile] = React.useState<Missile | null>(null);
  const [isMissilePlacementMode, setIsMissilePlacementMode] = React.useState(false);
  const [missileLaunchCoord, setMissileLaunchCoord] = React.useState<{ lat: number; lon: number } | null>(null);


  // General News & Stats State
  const [newsArticles, setNewsArticles] = React.useState<NewsArticle[]>([]);
  const [liveStats, setLiveStats] = React.useState<LiveStatistics | null>(null);
  const [loadingNews, setLoadingNews] = React.useState(false);

  // Active layer category state
  const [activeCategories, setActiveCategories] = useLocalStorage<Record<string, boolean>>("atlas_active_categories", {
    aviation: true,
    military: false,
    satellites: true,
    earthquakes: true,
    conflicts: false,
    cctv: true,
    maritime: true,
  });

  // Granular sub-category filters
  const [subFilters, setSubFilters] = useLocalStorage<Record<string, boolean>>("atlas_sub_filters", {
    // Aviation
    aviationCommercial: true,
    aviationPrivate: true,
    aviationPrivateJets: true,
    aviationMilitary: true,
    // Military
    militaryAirBases: true,
    militaryNavalBases: true,
    militaryArmyBases: true,
    militaryNuclear: true,
    militaryRefineries: true,
    // Satellites
    satellitesCommunication: true,
    satellitesGPS: true,
    satellitesSpy: true,
    satellitesScientific: true,
    // Earthquakes
    earthquakesMinor: true,
    earthquakesModerate: true,
    earthquakesMajor: true,
    // Conflicts
    conflictsInterstate: true,
    conflictsCivilWars: true,
    // CCTV
    cctvChokepoints: true,
    cctvCapitals: true,
    cctvPorts: true,
    // Maritime
    maritimeCargo: true,
    maritimeNavalVessels: true,
    maritimeNavalBases: true,
    maritimeTradeRoutes: true,
  });

  // Derived layerState compatible with background hooks
  const layerState = React.useMemo(() => ({
    satellites: activeCategories.satellites,
    aircraft: activeCategories.aviation,
    military: activeCategories.military,
    airports: activeCategories.aviation,
    earthquakes: activeCategories.earthquakes,
    conflicts: activeCategories.conflicts,
    civilWars: activeCategories.conflicts,
    nuclear: activeCategories.military,
    cctv: activeCategories.cctv,
    intelligence: activeCategories.intelligence,
    maritime: activeCategories.maritime,
    refineries: activeCategories.military && subFilters.militaryRefineries !== false,
    tradeRoutes: activeCategories.maritime && subFilters.maritimeTradeRoutes !== false,
  }), [activeCategories, subFilters]);

  // Selected Entity State
  const [selectedEntityType, setSelectedEntityType] = React.useState<
    "Satellite" | "Aircraft" | "Airport" | "Military Installation" | "Nuclear Facility" | "Earthquake" | "Conflict Zone" | "Cctv" | "CountryIntelligence" | "Cargo Ship" | "Naval Vessel" | "Oil Refinery" | "Marine Route" | null
  >(null);
  const [selectedEntityId, setSelectedEntityId] = React.useState<string | null>(null);
  const [selectedEntityDetail, setSelectedEntityDetail] = React.useState<any | null>(null);
  const [aircraftRoute, setAircraftRoute] = React.useState<[number, number, number][]>([]);

  // UI state
  const [leftActivePopup, setLeftActivePopup] = React.useState<string | null>(null);
  const [rightActivePanel, setRightActivePanel] = useLocalStorage<"search" | "news" | "markets" | "alerts" | "details" | "analysis" | null>("atlas_right_active_panel", "news");
  const [isMeasuringDistance, setIsMeasuringDistance] = React.useState(false);
  const [currentTime, setCurrentTime] = React.useState(new Date());
  const [mapStyle, setMapStyle] = useLocalStorage<string>("atlas_map_style", "dark"); // Default is dark
  const [flyToTrigger, setFlyToTrigger] = React.useState(0);
  const [cameraTarget, setCameraTarget] = React.useState<{ lat: number; lon: number; height: number } | null>(null);

  // Drawing & Tactical Marker state
  const [drawings, setDrawings] = React.useState<DrawingObject[]>(() => drawingsService.loadDrawings());
  const [tacticalMarkers, setTacticalMarkers] = React.useState<TacticalMarker[]>(() => tacticalMarkersService.loadMarkers());
  const [activeDrawingTool, setActiveDrawingTool] = React.useState<DrawingType | "marker" | "select" | null>(null);
  const [drawingColor, setDrawingColor] = React.useState("#ef4444");
  const [drawingStrokeWidth, setDrawingStrokeWidth] = React.useState(3);
  const [activeCircleRadius, setActiveCircleRadius] = React.useState<number | null>(null);

  // Undo / Redo stacks
  const [undoStack, setUndoStack] = React.useState<DrawingObject[][]>([]);
  const [redoStack, setRedoStack] = React.useState<DrawingObject[][]>([]);

  // Tactical Marker Palette Modal state
  const [isMarkerModalOpen, setIsMarkerModalOpen] = React.useState(false);
  const [selectedMarkerSymbol, setSelectedMarkerSymbol] = React.useState<TacticalSymbolType>("pin");
  const [_markerLabel, _setMarkerLabel] = React.useState("");
  const [_markerColor, _setMarkerColor] = React.useState("#ef4444");
  const [isPlacingMarker, setIsPlacingMarker] = React.useState(false);

  // Area Analysis state
  const [areaAnalysisData, setAreaAnalysisData] = React.useState<AreaAnalysisData | null>(null);

  // Drawing Handlers
  const handleAddDrawing = React.useCallback((newDrawing: DrawingObject) => {
    setUndoStack(prev => [...prev, drawings]);
    setRedoStack([]);
    setDrawings(prev => {
      const next = [...prev, newDrawing];
      drawingsService.saveDrawings(next);
      return next;
    });
  }, [drawings]);

  const handleAddMarker = React.useCallback((newMarker: TacticalMarker) => {
    setTacticalMarkers(prev => {
      const next = [...prev, newMarker];
      tacticalMarkersService.saveMarkers(next);
      return next;
    });
  }, []);

  const handleUndo = React.useCallback(() => {
    if (undoStack.length === 0) return;
    const previous = undoStack[undoStack.length - 1];
    setRedoStack(prev => [...prev, drawings]);
    setDrawings(previous);
    drawingsService.saveDrawings(previous);
    setUndoStack(prev => prev.slice(0, -1));
  }, [undoStack, drawings]);

  const handleRedo = React.useCallback(() => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setUndoStack(prev => [...prev, drawings]);
    setDrawings(next);
    drawingsService.saveDrawings(next);
    setRedoStack(prev => prev.slice(0, -1));
  }, [redoStack, drawings]);

  const handleClearAll = React.useCallback(() => {
    setUndoStack(prev => [...prev, drawings]);
    setRedoStack([]);
    setDrawings([]);
    setTacticalMarkers([]);
    drawingsService.saveDrawings([]);
    tacticalMarkersService.saveMarkers([]);
  }, [drawings]);

  // Circle Area Analysis Trigger Handler
  const handleCircleCompleted = React.useCallback(async (center: { lat: number; lon: number }, radiusMeters: number) => {
    const areaSqKm = calculateCircleAreaSqKm(radiusMeters);
    setAreaAnalysisData({
      center,
      radiusMeters,
      areaSqKm,
      entities: [],
      loading: true,
    });
    setRightActivePanel("analysis");

    // Collect matching local dataset items first
    const localEntities: MappedEntity[] = [];

    // 1. Airports
    airports.forEach(ap => {
      if (isPointInCircle(ap.lat, ap.lon, center.lat, center.lon, radiusMeters)) {
        localEntities.push({
          id: `ap-${ap.id}`,
          name: ap.name,
          category: "Airports",
          lat: ap.lat,
          lon: ap.lon,
          distanceKm: parseFloat(calculateHaversineDistance(center.lat, center.lon, ap.lat, ap.lon).toFixed(2)),
          details: `ICAO: ${ap.icao} | Type: ${ap.type}`,
        });
      }
    });

    // 2. Military Installations
    military.forEach(m => {
      if (isPointInCircle(m.lat, m.lon, center.lat, center.lon, radiusMeters)) {
        localEntities.push({
          id: `mil-${m.id}`,
          name: m.name,
          category: "Military Installations",
          lat: m.lat,
          lon: m.lon,
          distanceKm: parseFloat(calculateHaversineDistance(center.lat, center.lon, m.lat, m.lon).toFixed(2)),
          details: `Country: ${m.country} | Type: ${m.type}`,
        });
      }
    });

    // 3. Nuclear Facilities
    nuclear.forEach(n => {
      if (isPointInCircle(n.lat, n.lon, center.lat, center.lon, radiusMeters)) {
        localEntities.push({
          id: `nuc-${n.id}`,
          name: n.name,
          category: "Nuclear Facilities",
          lat: n.lat,
          lon: n.lon,
          distanceKm: parseFloat(calculateHaversineDistance(center.lat, center.lon, n.lat, n.lon).toFixed(2)),
          details: `Type: ${n.type} | Operator: ${n.operator}`,
        });
      }
    });

    // 4. Earthquakes
    earthquakes.forEach(e => {
      if (isPointInCircle(e.lat, e.lon, center.lat, center.lon, radiusMeters)) {
        localEntities.push({
          id: `eq-${e.id}`,
          name: `M ${e.magnitude} Earthquake`,
          category: "Earthquakes",
          lat: e.lat,
          lon: e.lon,
          distanceKm: parseFloat(calculateHaversineDistance(center.lat, center.lon, e.lat, e.lon).toFixed(2)),
          details: `Depth: ${e.depth}km | ${e.location}`,
        });
      }
    });

    // 5. Conflict Zones
    conflicts.forEach(c => {
      if (isPointInCircle(c.lat, c.lon, center.lat, center.lon, radiusMeters)) {
        localEntities.push({
          id: `cz-${c.id}`,
          name: `${c.region} (${c.country})`,
          category: "Conflict Zones",
          lat: c.lat,
          lon: c.lon,
          distanceKm: parseFloat(calculateHaversineDistance(center.lat, center.lon, c.lat, c.lon).toFixed(2)),
          details: c.status,
        });
      }
    });

    // 6. Live Aircraft
    aircraft.forEach(a => {
      if (isPointInCircle(a.lat, a.lon, center.lat, center.lon, radiusMeters)) {
        localEntities.push({
          id: `ac-${a.id}`,
          name: a.callsign ? `Flight ${a.callsign}` : `Aircraft ${a.icao24}`,
          category: "Aircraft",
          lat: a.lat,
          lon: a.lon,
          distanceKm: parseFloat(calculateHaversineDistance(center.lat, center.lon, a.lat, a.lon).toFixed(2)),
          details: `Speed: ${a.speed}km/h | Alt: ${Math.round(a.alt)}m`,
        });
      }
    });

    // 7. Satellites overhead
    satellites.forEach(s => {
      if (isPointInCircle(s.lat, s.lon, center.lat, center.lon, radiusMeters)) {
        localEntities.push({
          id: `sat-${s.id}`,
          name: s.name,
          category: "Satellites",
          lat: s.lat,
          lon: s.lon,
          distanceKm: parseFloat(calculateHaversineDistance(center.lat, center.lon, s.lat, s.lon).toFixed(2)),
          details: `Alt: ${Math.round(s.alt)}km | Speed: ${s.velocity}km/s`,
        });
      }
    });

    // 8. Ships
    ships.forEach(sh => {
      if (isPointInCircle(sh.lat, sh.lon, center.lat, center.lon, radiusMeters)) {
        localEntities.push({
          id: `sh-${sh.id}`,
          name: sh.name,
          category: sh.type === "Naval Vessel" ? "Military Installations" : "Other POI",
          lat: sh.lat,
          lon: sh.lon,
          distanceKm: parseFloat(calculateHaversineDistance(center.lat, center.lon, sh.lat, sh.lon).toFixed(2)),
          details: `Type: ${sh.type} | Speed: ${sh.speed}kts`,
        });
      }
    });

    // Populate local entities immediately with 0ms lag!
    setAreaAnalysisData({
      center,
      radiusMeters,
      areaSqKm,
      entities: localEntities,
      loading: false,
    });

    // Background asynchronous Overpass OSM query
    overpassService.fetchEntitiesInRadius(center.lat, center.lon, radiusMeters)
      .then(osmEntities => {
        if (osmEntities && osmEntities.length > 0) {
          setAreaAnalysisData(prev => {
            if (!prev) return null;
            return {
              ...prev,
              entities: [...localEntities, ...osmEntities],
            };
          });
        }
      })
      .catch(err => console.warn("Background Overpass query warning:", err));
  }, [airports, military, nuclear, earthquakes, conflicts, aircraft, satellites, ships]);

  const handleSelectAreaEntity = React.useCallback((entity: MappedEntity) => {
    setCameraTarget({
      lat: entity.lat,
      lon: entity.lon,
      height: 25000.0,
    });
  }, []);

  // Globe visual settings
  const [showBorders] = useLocalStorage<boolean>("atlas_show_borders", true);
  const [showGrid] = useLocalStorage<boolean>("atlas_show_grid", false);
  const [showTerrain] = useLocalStorage<boolean>("atlas_show_terrain", false);
  const [showAtmosphere] = useLocalStorage<boolean>("atlas_show_atmosphere", true);
  const [showLighting] = useLocalStorage<boolean>("atlas_show_lighting", false); // Muted by default
  const [showClouds] = useLocalStorage<boolean>("atlas_show_clouds", false);

  React.useEffect(() => {
    if (activeCategories.maritime === undefined) {
      setActiveCategories(prev => ({ ...prev, maritime: true }));
    }
    if (subFilters.maritimeCargo === undefined) {
      setSubFilters(prev => ({
        ...prev,
        maritimeCargo: true,
        maritimeNavalVessels: true,
        maritimeNavalBases: true,
        maritimeTradeRoutes: true
      }));
    }
    if (subFilters.militaryRefineries === undefined) {
      setSubFilters(prev => ({
        ...prev,
        militaryRefineries: true
      }));
    }
  }, [activeCategories, subFilters, setActiveCategories, setSubFilters]);

  // Time updater for bottom operational clock bar
  React.useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // 1. Initial generic loaders (News & Stats)
  React.useEffect(() => {
    const fetchGeneralData = async () => {
      setLoadingNews(true);
      try {
        const [news, stats] = await Promise.all([
          api.fetchNews(),
          api.fetchStats()
        ]);
        setNewsArticles(news);
        setLiveStats(stats);
      } catch (err) {
        console.error("Failed to load news or stats:", err);
      } finally {
        setLoadingNews(false);
      }
    };

    fetchGeneralData();
    const interval = setInterval(fetchGeneralData, 60000); // Update stats/news every minute
    return () => clearInterval(interval);
  }, []);

  // 1.5. Initial missile database loader
  React.useEffect(() => {
    api.fetchMissiles().then(setMissiles).catch(err => console.error("Error loading missiles database:", err));
  }, []);

  // 2. Poll Satellites (every 10s)
  React.useEffect(() => {
    if (!layerState.satellites) return;
    const fetchSats = async () => {
      try {
        const data = await api.fetchSatellites();
        setSatellites(data);
      } catch (err) {
        console.error("Failed to load satellites:", err);
      }
    };

    fetchSats();
    const interval = setInterval(fetchSats, 10000);
    return () => clearInterval(interval);
  }, [layerState.satellites]);

  // 3. Poll Aircraft (every 20s)
  React.useEffect(() => {
    if (!layerState.aircraft) return;
    const fetchAir = async () => {
      try {
        const data = await api.fetchAircraft();
        setAircraft(data);
      } catch (err) {
        console.error("Failed to load aircraft:", err);
      }
    };

    fetchAir();
    const interval = setInterval(fetchAir, 20000);
    return () => clearInterval(interval);
  }, [layerState.aircraft]);

  // 4. Poll Earthquakes (every 60s)
  React.useEffect(() => {
    if (!layerState.earthquakes) return;
    const fetchEq = async () => {
      try {
        const data = await api.fetchEarthquakes();
        setEarthquakes(data);
      } catch (err) {
        console.error("Failed to load earthquakes:", err);
      }
    };

    fetchEq();
    const interval = setInterval(fetchEq, 60000);
    return () => clearInterval(interval);
  }, [layerState.earthquakes]);

  // 4.5. Poll Ships (every 30s)
  React.useEffect(() => {
    if (!layerState.maritime) return;
    const fetchShips = async () => {
      try {
        const data = await api.fetchMaritime();
        setShips(data);
      } catch (err) {
        console.error("Failed to load maritime ships:", err);
      }
    };

    fetchShips();
    const interval = setInterval(fetchShips, 30000);
    return () => clearInterval(interval);
  }, [layerState.maritime]);

  // 5. Static layer loaders on check
  React.useEffect(() => {
    if (layerState.airports && airports.length === 0) {
      api.fetchAirports().then(setAirports).catch(err => console.error("Error fetching airports:", err));
    }
  }, [layerState.airports]);

  React.useEffect(() => {
    if (layerState.military && military.length === 0) {
      api.fetchMilitary().then(setMilitary).catch(err => console.error("Error fetching military:", err));
    }
  }, [layerState.military]);

  React.useEffect(() => {
    if (layerState.nuclear && nuclear.length === 0) {
      api.fetchNuclear().then(setNuclear).catch(err => console.error("Error fetching nuclear:", err));
    }
  }, [layerState.nuclear]);

  React.useEffect(() => {
    if ((layerState.conflicts || layerState.civilWars) && conflicts.length === 0) {
      api.fetchConflicts().then(setConflicts).catch(err => console.error("Error fetching conflicts:", err));
    }
  }, [layerState.conflicts, layerState.civilWars]);


  // 6. Selected Entity Details loader
  React.useEffect(() => {
    if (!selectedEntityId || !selectedEntityType) {
      setSelectedEntityDetail(null);
      setAircraftRoute([]);
      return;
    }

    const fetchDetails = async () => {
      try {
        if (selectedEntityType === "Satellite") {
          const detail = await api.fetchSatelliteDetail(selectedEntityId);
          setSelectedEntityDetail(detail);
        } else if (selectedEntityType === "Aircraft") {
          const [detail, route] = await Promise.all([
            api.fetchAircraftDetail(selectedEntityId),
            api.fetchAircraftRoute(selectedEntityId)
          ]);
          setSelectedEntityDetail(detail);
          setAircraftRoute(route);
        } else if (selectedEntityType === "CountryIntelligence") {
          setSelectedEntityDetail({ loading: true });
          try {
            const queryUrl = selectedEntityId.length === 3
              ? `https://restcountries.com/v3.1/alpha/${selectedEntityId}`
              : `https://restcountries.com/v3.1/name/${encodeURIComponent(selectedEntityId)}?fullText=true`;
            const res = await fetch(queryUrl);
            if (!res.ok) throw new Error("API call failed");
            const data = await res.json();
            if (data && data.length > 0) {
              const baseDossier = compileGeopoliticalDossier(data[0]);

              // Fetch real World Bank data for GDP, Growth, Inflation, and Military Expenditures
              try {
                const countryCode = baseDossier.code;
                const indicators = {
                  gdp: "NY.GDP.MKTP.CD",
                  growth: "NY.GDP.MKTP.KD.ZG",
                  inflation: "FP.CPI.TOTL.ZG",
                  militaryGdp: "MS.MIL.XPND.GD.ZS",
                  militaryTotal: "MS.MIL.XPND.CD"
                };

                const fetchIndicator = async (indId: string) => {
                  try {
                    const wbRes = await fetch(`https://api.worldbank.org/v2/country/${countryCode}/indicator/${indId}?format=json&mrnev=1`);
                    if (!wbRes.ok) return null;
                    const wbData = await wbRes.json();
                    if (wbData && wbData[1] && wbData[1].length > 0) {
                      return wbData[1][0];
                    }
                  } catch (e) {
                    console.warn(`Error fetching World Bank indicator ${indId}:`, e);
                  }
                  return null;
                };

                const [gdpVal, growthVal, inflationVal, milGdpVal, milTotalVal] = await Promise.all([
                  fetchIndicator(indicators.gdp),
                  fetchIndicator(indicators.growth),
                  fetchIndicator(indicators.inflation),
                  fetchIndicator(indicators.militaryGdp),
                  fetchIndicator(indicators.militaryTotal)
                ]);

                if (gdpVal && gdpVal.value !== null) {
                  const val = gdpVal.value;
                  baseDossier.gdpNominal = val >= 1e12
                    ? `$${(val / 1e12).toFixed(2)} Trillion`
                    : val >= 1e9
                      ? `$${(val / 1e9).toFixed(2)} Billion`
                      : `$${val.toLocaleString()}`;
                }

                if (growthVal && growthVal.value !== null) {
                  baseDossier.gdpGrowth = `${growthVal.value >= 0 ? "+" : ""}${growthVal.value.toFixed(2)}%`;
                }

                if (inflationVal && inflationVal.value !== null) {
                  baseDossier.inflationRate = `${inflationVal.value.toFixed(2)}%`;
                }

                if (milGdpVal && milGdpVal.value !== null) {
                  baseDossier.militaryGdpShare = `${milGdpVal.value.toFixed(2)}%`;
                }

                if (milTotalVal && milTotalVal.value !== null) {
                  const val = milTotalVal.value;
                  baseDossier.militaryBudget = val >= 1e9
                    ? `$${(val / 1e9).toFixed(2)} Billion`
                    : `$${(val / 1e6).toFixed(2)} Million`;
                }
              } catch (wbErr) {
                console.warn("Failed to fetch real World Bank metrics, utilizing offline database fallback:", wbErr);
              }

              setSelectedEntityDetail(baseDossier);
            } else {
              throw new Error("No data returned");
            }
          } catch (e) {
            setSelectedEntityDetail(getOfflineGeopoliticalDossier(selectedEntityId));
          }
        } else {
          // Static databases: find in locally cached lists
          let localDetail = null;
          if (selectedEntityType === "Airport") {
            localDetail = airports.find(ap => ap.id === selectedEntityId);
          } else if (selectedEntityType === "Military Installation") {
            localDetail = military.find(m => m.id === selectedEntityId);
          } else if (selectedEntityType === "Nuclear Facility") {
            localDetail = nuclear.find(n => n.id === selectedEntityId);
          } else if (selectedEntityType === "Earthquake") {
            localDetail = earthquakes.find(e => e.id === selectedEntityId);
          } else if (selectedEntityType === "Conflict Zone") {
            localDetail = conflicts.find(c => c.id === selectedEntityId);
          } else if (selectedEntityType === "Cargo Ship" || selectedEntityType === "Naval Vessel") {
            localDetail = ships.find(s => s.id === selectedEntityId);
          } else if (selectedEntityType === "Oil Refinery") {
            localDetail = OIL_REFINERIES.find(r => r.id === selectedEntityId);
          } else if (selectedEntityType === "Marine Route") {
            localDetail = [...GLOBAL_TRADE_ROUTES, ...NAVAL_PATROL_ROUTES].find(r => r.id === selectedEntityId);
          }
          setSelectedEntityDetail(localDetail);
        }
      } catch (err) {
        console.error("Failed to fetch selected entity detail:", err);
      }
    };

    fetchDetails();

    // Poll updates for active entities (satellites and aircraft metrics)
    let interval: any = null;
    if (selectedEntityType === "Satellite" || selectedEntityType === "Aircraft") {
      interval = setInterval(fetchDetails, selectedEntityType === "Satellite" ? 10000 : 20000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [selectedEntityId, selectedEntityType, satellites, aircraft, nuclear, earthquakes, conflicts, ships]);

  // Global Ctrl+K hotkey for search and Escape for clearing
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        setRightActivePanel((prev) => prev === "search" ? null : "search");
      }
      if (e.key === "Escape") {
        e.preventDefault();
        setSelectedEntityId(null);
        setSelectedEntityType(null);
        setRightActivePanel(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleToggleCategory = (key: string) => {
    setActiveCategories((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      // Clear selections if disabling category
      if (key === "satellites" && !next.satellites && selectedEntityType === "Satellite") {
        setSelectedEntityId(null);
        setSelectedEntityType(null);
      }
      if (key === "aviation" && !next.aviation && (selectedEntityType === "Aircraft" || selectedEntityType === "Airport")) {
        setSelectedEntityId(null);
        setSelectedEntityType(null);
      }
      if (key === "military" && !next.military && (selectedEntityType === "Military Installation" || selectedEntityType === "Nuclear Facility" || selectedEntityType === "Oil Refinery")) {
        setSelectedEntityId(null);
        setSelectedEntityType(null);
      }
      if (key === "earthquakes" && !next.earthquakes && selectedEntityType === "Earthquake") {
        setSelectedEntityId(null);
        setSelectedEntityType(null);
      }
      if (key === "conflicts" && !next.conflicts && selectedEntityType === "Conflict Zone") {
        setSelectedEntityId(null);
        setSelectedEntityType(null);
      }
      if (key === "cctv" && !next.cctv && selectedEntityType === "Cctv") {
        setSelectedEntityId(null);
        setSelectedEntityType(null);
      }
      if (key === "maritime" && !next.maritime && (selectedEntityType === "Cargo Ship" || selectedEntityType === "Naval Vessel" || selectedEntityType === "Marine Route")) {
        setSelectedEntityId(null);
        setSelectedEntityType(null);
      }
      return next;
    });
  };

  // FlyTo button clicked in sidebar
  const handleFlyToEntity = () => {
    setFlyToTrigger((prev) => prev + 1);
  };

  const handleSelectEntity = (
    id: string,
    type: "Satellite" | "Aircraft" | "Airport" | "Military Installation" | "Nuclear Facility" | "Earthquake" | "Conflict Zone" | "Cctv" | "CountryIntelligence" | "Cargo Ship" | "Naval Vessel" | "Oil Refinery" | "Marine Route"
  ) => {
    setSelectedEntityId(id);
    setSelectedEntityType(type as any);
    setRightActivePanel("details"); // Auto expand details tab in the right panel!
  };

  // Handle Search Results selection
  const handleSelectSearchResult = (result: SearchResultItem) => {
    // Automatically enable corresponding activeCategories
    if (result.type === "Satellite" && !activeCategories.satellites) {
      setActiveCategories(prev => ({ ...prev, satellites: true }));
    }
    if (result.type === "Aircraft" && !activeCategories.aviation) {
      setActiveCategories(prev => ({ ...prev, aviation: true }));
    }
    if (result.type === "Airport" && !activeCategories.aviation) {
      setActiveCategories(prev => ({ ...prev, aviation: true }));
    }
    if (result.type === "Military Installation" && !activeCategories.military) {
      setActiveCategories(prev => ({ ...prev, military: true }));
    }
    if (result.type === "Nuclear Facility" && !activeCategories.military) {
      setActiveCategories(prev => ({ ...prev, military: true }));
    }
    if (result.type === "Oil Refinery" && !activeCategories.military) {
      setActiveCategories(prev => ({ ...prev, military: true }));
    }
    if (result.type === "Earthquake" && !activeCategories.earthquakes) {
      setActiveCategories(prev => ({ ...prev, earthquakes: true }));
    }
    if (result.type === "Conflict Zone" && !activeCategories.conflicts) {
      setActiveCategories(prev => ({ ...prev, conflicts: true }));
    }
    if ((result.type === "Cargo Ship" || result.type === "Naval Vessel" || result.type === "Marine Route") && !activeCategories.maritime) {
      setActiveCategories(prev => ({ ...prev, maritime: true }));
    }

    if (result.type === "Country" || result.type === "City") {
      const height = result.type === "Country" ? 4000000.0 : 150000.0;
      setCameraTarget({
        lat: result.lat,
        lon: result.lon,
        height
      });
    } else {
      handleSelectEntity(result.id, result.type as any);
      setTimeout(() => {
        setFlyToTrigger((prev) => prev + 1);
      }, 100);
    }
  };

  // Dataset filter logic based on checklist states
  const filteredAircraft = React.useMemo(() => {
    if (!activeCategories.aviation) return [];
    return aircraft.filter((a) => {
      const cls = classifyAircraft(a);
      if (cls === "Commercial") return subFilters.aviationCommercial;
      if (cls === "Private") return subFilters.aviationPrivate;
      if (cls === "Private Jets") return subFilters.aviationPrivateJets;
      if (cls === "Military") return subFilters.aviationMilitary;
      return true;
    });
  }, [aircraft, activeCategories.aviation, subFilters]);

  const filteredAirports = React.useMemo(() => {
    if (!activeCategories.aviation) return [];
    return airports;
  }, [airports, activeCategories.aviation]);

  const filteredSatellites = React.useMemo(() => {
    if (!activeCategories.satellites) return [];
    return satellites.filter((s) => {
      const cls = classifySatellite(s);
      if (cls === "Communication") return subFilters.satellitesCommunication;
      if (cls === "GPS") return subFilters.satellitesGPS;
      if (cls === "Spy") return subFilters.satellitesSpy;
      if (cls === "Scientific") return subFilters.satellitesScientific;
      return true;
    });
  }, [satellites, activeCategories.satellites, subFilters]);

  const filteredMilitary = React.useMemo(() => {
    if (!activeCategories.military) return [];
    return military.filter((m) => {
      const type = (m.type || "").toUpperCase();
      if (type.includes("AIR")) return subFilters.militaryAirBases;
      if (type.includes("NAVAL")) return subFilters.militaryNavalBases;
      if (type.includes("ARMY") || type.includes("FORT")) return subFilters.militaryArmyBases;
      return true;
    });
  }, [military, activeCategories.military, subFilters]);

  const filteredNuclear = React.useMemo(() => {
    if (!activeCategories.military) return [];
    return subFilters.militaryNuclear ? nuclear : [];
  }, [nuclear, activeCategories.military, subFilters.militaryNuclear]);

  const filteredEarthquakes = React.useMemo(() => {
    if (!activeCategories.earthquakes) return [];
    return earthquakes.filter((e) => {
      const mag = e.magnitude;
      if (mag < 4.0) return subFilters.earthquakesMinor;
      if (mag <= 5.5) return subFilters.earthquakesModerate;
      return subFilters.earthquakesMajor;
    });
  }, [earthquakes, activeCategories.earthquakes, subFilters]);

  const filteredConflicts = React.useMemo(() => {
    if (!activeCategories.conflicts) return [];
    return conflicts.filter((c) => {
      if (c.type === "Civil War Zone") return subFilters.conflictsCivilWars;
      return subFilters.conflictsInterstate;
    });
  }, [conflicts, activeCategories.conflicts, subFilters]);

  const filteredCctv = React.useMemo(() => {
    if (!activeCategories.cctv) return [];
    return mockCctvLocations.filter((c) => {
      if (c.type === "Chokepoint") return subFilters.cctvChokepoints;
      if (c.type === "Capital") return subFilters.cctvCapitals;
      return subFilters.cctvPorts;
    });
  }, [activeCategories.cctv, subFilters]);

  const filteredShips = React.useMemo(() => {
    if (!activeCategories.maritime) return [];
    return ships.filter((ship) => {
      if (ship.type === "Cargo Ship") return subFilters.maritimeCargo;
      if (ship.type === "Naval Vessel") return subFilters.maritimeNavalVessels;
      return true;
    });
  }, [ships, activeCategories.maritime, subFilters]);

  const filteredRefineries = React.useMemo(() => {
    if (!activeCategories.military || !subFilters.militaryRefineries) return [];
    return OIL_REFINERIES;
  }, [activeCategories.military, subFilters.militaryRefineries]);

  const filteredTradeRoutes = React.useMemo(() => {
    if (!activeCategories.maritime || !subFilters.maritimeTradeRoutes) return [];
    return [...GLOBAL_TRADE_ROUTES, ...NAVAL_PATROL_ROUTES];
  }, [activeCategories.maritime, subFilters.maritimeTradeRoutes]);

  // Construct dynamic scrolling marquee string
  const marqueeText = React.useMemo(() => {
    const items: string[] = [];
    if (newsArticles.length > 0) {
      items.push(`[INTEL HEADLINE] ${newsArticles[0].headline}`);
      if (newsArticles[1]) items.push(`[INTEL HEADLINE] ${newsArticles[1].headline}`);
    }
    if (earthquakes.length > 0) {
      const majorEq = earthquakes.find(e => e.magnitude >= 5.0) || earthquakes[0];
      items.push(`[USGS SEISMIC ALERT] M${majorEq.magnitude} in ${majorEq.location}`);
    }
    if (conflicts.length > 0) {
      items.push(`[REGIONAL CONFLICT ALERT] Escalation detected in ${conflicts[0].country}`);
    }
    items.push(`[MARKETS] BTC/USD $62,910 (+1.85%) • NIFTY 50 25,120 (+0.38%) • S&P 500 (-0.12%)`);
    items.push(`[GLOBAL MONITORING] Systems online. Scanning satellite orbits and maritime chokepoints.`);

    const combined = items.join("    •    ");
    return `${combined}    •    ${combined}`;
  }, [newsArticles, earthquakes, conflicts]);

  // Dynamic counts for each sub-filter category
  const subFilterCounts = React.useMemo(() => {
    const counts: Record<string, number> = {
      // Aviation
      aviationCommercial: 0,
      aviationPrivate: 0,
      aviationPrivateJets: 0,
      aviationMilitary: 0,
      // Military
      militaryAirBases: 0,
      militaryNavalBases: 0,
      militaryArmyBases: 0,
      militaryNuclear: nuclear.length,
      militaryRefineries: OIL_REFINERIES.length,
      // Satellites
      satellitesCommunication: 0,
      satellitesGPS: 0,
      satellitesSpy: 0,
      satellitesScientific: 0,
      // Earthquakes
      earthquakesMinor: 0,
      earthquakesModerate: 0,
      earthquakesMajor: 0,
      // Conflicts
      conflictsInterstate: 0,
      conflictsCivilWars: 0,
      // CCTV
      cctvChokepoints: 0,
      cctvCapitals: 0,
      cctvPorts: 0,
      // Maritime
      maritimeCargo: 0,
      maritimeNavalVessels: 0,
      maritimeNavalBases: military.filter(m => (m.type || "").toUpperCase().includes("NAVAL")).length,
      maritimeTradeRoutes: GLOBAL_TRADE_ROUTES.length + NAVAL_PATROL_ROUTES.length,
    };

    aircraft.forEach((a) => {
      const cls = classifyAircraft(a);
      if (cls === "Commercial") counts.aviationCommercial++;
      else if (cls === "Private") counts.aviationPrivate++;
      else if (cls === "Private Jets") counts.aviationPrivateJets++;
      else if (cls === "Military") counts.aviationMilitary++;
    });

    military.forEach((m) => {
      const type = (m.type || "").toUpperCase();
      if (type.includes("AIR")) counts.militaryAirBases++;
      else if (type.includes("NAVAL")) counts.militaryNavalBases++;
      else if (type.includes("ARMY") || type.includes("FORT")) counts.militaryArmyBases++;
    });

    satellites.forEach((s) => {
      const cls = classifySatellite(s);
      if (cls === "Communication") counts.satellitesCommunication++;
      else if (cls === "GPS") counts.satellitesGPS++;
      else if (cls === "Spy") counts.satellitesSpy++;
      else if (cls === "Scientific") counts.satellitesScientific++;
    });

    earthquakes.forEach((e) => {
      const mag = e.magnitude;
      if (mag < 4.0) counts.earthquakesMinor++;
      else if (mag <= 5.5) counts.earthquakesModerate++;
      else counts.earthquakesMajor++;
    });

    conflicts.forEach((c) => {
      if (c.type === "Civil War Zone") counts.conflictsCivilWars++;
      else counts.conflictsInterstate++;
    });

    mockCctvLocations.forEach((c) => {
      if (c.type === "Chokepoint") counts.cctvChokepoints++;
      else if (c.type === "Capital") counts.cctvCapitals++;
      else counts.cctvPorts++;
    });

    ships.forEach((ship) => {
      if (ship.type === "Cargo Ship") counts.maritimeCargo++;
      else if (ship.type === "Naval Vessel") counts.maritimeNavalVessels++;
    });

    return counts;
  }, [aircraft, military, satellites, earthquakes, conflicts, nuclear, ships]);

  const renderPopupCheck = (field: string, label: string) => {
    const count = subFilterCounts[field] !== undefined ? subFilterCounts[field] : 0;
    return (
      <label className="flex items-center justify-between cursor-pointer py-0.5 hover:text-white select-none">
        <span className="text-white/50 text-[11px] flex items-center gap-1.5">
          <span>{label}</span>
          <span className="text-[9px] text-white/35 font-mono">({count})</span>
        </span>
        <input
          type="checkbox"
          checked={subFilters[field]}
          onChange={() => setSubFilters(prev => ({ ...prev, [field]: !prev[field] }))}
          className="rounded bg-transparent border-white/20 text-white focus:ring-0 h-3.5 w-3.5 cursor-pointer accent-white"
        />
      </label>
    );
  };

  // Close left popups AND right panel when click happens outside
  React.useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      // Close left popups if click is outside left toolbar area
      if (leftActivePopup && !target.closest('.left-toolbar-area')) {
        setLeftActivePopup(null);
      }
      // Close right panel if click is outside right toolbar + sidebar area
      if (rightActivePanel && !target.closest('.right-panel-area') && !target.closest('.right-toolbar-area')) {
        setRightActivePanel(null);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [leftActivePopup, rightActivePanel]);

  const isSimActive = !!selectedSimMissile || isMissileModalOpen || isMissilePlacementMode || !!missileLaunchCoord;

  return (
    <div className="relative w-full h-full bg-background-primary overflow-hidden">
      {/* 3D Globe Viewer */}
      <CesiumGlobe
        layerState={isSimActive ? {
          satellites: false,
          aircraft: false,
          military: false,
          airports: false,
          earthquakes: false,
          conflicts: false,
          civilWars: false,
          nuclear: false,
          intelligence: false,
          maritime: false,
        } as any : layerState}
        satellites={isSimActive ? [] : filteredSatellites}
        aircraft={isSimActive ? [] : filteredAircraft}
        airports={isSimActive ? [] : filteredAirports}
        military={isSimActive ? [] : filteredMilitary}
        nuclear={isSimActive ? [] : filteredNuclear}
        earthquakes={isSimActive ? [] : filteredEarthquakes}
        conflicts={isSimActive ? [] : filteredConflicts}
        ships={isSimActive ? [] : filteredShips}
        cctv={isSimActive ? [] : filteredCctv}
        refineries={isSimActive ? [] : filteredRefineries}
        tradeRoutes={isSimActive ? [] : filteredTradeRoutes}
        isMeasuringDistance={isMeasuringDistance}
        selectedEntityType={selectedEntityType}
        selectedEntityId={selectedEntityId}
        onSelectEntity={handleSelectEntity}
        aircraftRoute={aircraftRoute}
        mapStyle={mapStyle}
        showBorders={showBorders}
        showGrid={showGrid}
        showTerrain={showTerrain}
        showAtmosphere={showAtmosphere}
        showLighting={showLighting}
        showClouds={showClouds}
        flyToTrigger={flyToTrigger}
        cameraTarget={cameraTarget}
        selectedSimMissile={selectedSimMissile}
        isMissilePlacementMode={isMissilePlacementMode}
        missileLaunchCoord={missileLaunchCoord}
        onPlaceMissile={(lat, lon) => {
          setMissileLaunchCoord({ lat, lon });
          setIsMissilePlacementMode(false);
        }}
        activeTool={activeDrawingTool}
        selectedColor={drawingColor}
        strokeWidth={drawingStrokeWidth}
        drawings={drawings}
        onAddDrawing={handleAddDrawing}
        tacticalMarkers={tacticalMarkers}
        onAddMarker={handleAddMarker}
        selectedMarkerSymbol={selectedMarkerSymbol}
        selectedMarkerLabel={_markerLabel}
        selectedMarkerColor={_markerColor}
        isPlacingMarker={isPlacingMarker}
        onFinishPlacingMarker={() => setIsPlacingMarker(false)}
        onCircleCompleted={handleCircleCompleted}
        onCircleRadiusChange={setActiveCircleRadius}
      />

      {/* Floating Drawing Toolbar */}
      <DrawingToolbar
        activeTool={activeDrawingTool}
        onSelectTool={setActiveDrawingTool}
        selectedColor={drawingColor}
        onChangeColor={setDrawingColor}
        strokeWidth={drawingStrokeWidth}
        onChangeStrokeWidth={setDrawingStrokeWidth}
        onUndo={handleUndo}
        onRedo={handleRedo}
        onClearAll={handleClearAll}
        canUndo={undoStack.length > 0}
        canRedo={redoStack.length > 0}
        drawingsCount={drawings.length}
        markersCount={tacticalMarkers.length}
        onOpenMarkerModal={() => setIsMarkerModalOpen(true)}
        activeCircleRadius={activeCircleRadius}
      />

      {/* Floating Centered Header (ATLAS ONLY, small, no logo/dot) - No Background */}
      <header className="fixed top-4 left-4 z-50 select-none">
        <h1
          className="text-xs font-bold uppercase tracking-wider text-white opacity-85"
          style={{ fontFamily: "'Cinzel', 'Georgia', serif" }}
        >
          ATLAS
        </h1>
      </header>

      {/* Left Sidebar (Floating Centered Toolbar + Hover checklists) - Solid Black */}
      <div className="left-toolbar-area fixed top-1/2 -translate-y-1/2 left-4 z-40 flex flex-col gap-1.5 bg-black border border-white/10 rounded-full py-2.5 px-1.5 shadow-2xl">
        {[
          {
            id: "aviation",
            label: "Aviation",
            icon: (
              <svg stroke="currentColor" fill="none" strokeWidth="1.5" viewBox="0 0 24 24" className="w-4 h-4">
                <path d="M12 2v20M2 12h20" stroke="currentColor" strokeWidth="0.5" strokeOpacity="0.4" />
                <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="0.5" strokeDasharray="2 2" strokeOpacity="0.3" />
                <path d="M12 5l4 6-4-1.5-4 1.5z" fill="currentColor" fillOpacity="0.2" />
                <path d="M12 3v13M7 11.5l5-2 5 2M9.5 15.5l2.5-.8 2.5.8" />
              </svg>
            )
          },
          {
            id: "satellites",
            label: "Satellites",
            icon: (
              <svg stroke="currentColor" fill="none" strokeWidth="1.5" viewBox="0 0 24 24" className="w-4 h-4">
                <path d="M2 18A12 12 0 0 1 20 6" stroke="currentColor" strokeWidth="0.5" strokeOpacity="0.5" />
                <rect x="9" y="9" width="6" height="6" rx="1" fill="currentColor" fillOpacity="0.2" />
                <path d="M5 11h4v2H5zM15 11h4v2h-4z" fill="currentColor" />
                <line x1="9" y1="12" x2="15" y2="12" />
                <path d="M10 17a3 3 0 0 0 4 0" strokeDasharray="1.5 1.5" />
              </svg>
            )
          },
          {
            id: "maritime",
            label: "Maritime",
            icon: (
              <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" className="w-4 h-4">
                <circle cx="12" cy="5" r="3" />
                <line x1="12" y1="22" x2="12" y2="8" />
                <path d="M5 12h14M12 22a7 7 0 0 0 7-7M12 22a7 7 0 0 1-7-7" />
              </svg>
            )
          },
          { id: "military", label: "Military", icon: <FiShield className="w-4 h-4" /> },
          { id: "earthquakes", label: "Earthquakes", icon: <FiActivity className="w-4 h-4" /> },
          { id: "conflicts", label: "Civil Wars", icon: <FiAlertTriangle className="w-4 h-4" /> },
          { id: "cctv", label: "OS Live CCTV Feeds", icon: <FiVideo className="w-4 h-4" /> },
          {
            id: "weather",
            label: "Weather Systems",
            icon: (
              <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" className="w-4 h-4">
                <path d="M19 16.9A5 5 0 0 0 18 7h-1.26a8 8 0 1 0-11.62 8.58" />
              </svg>
            )
          },
          {
            id: "datacenters",
            label: "Data Centers",
            icon: (
              <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" className="w-4 h-4">
                <rect x="2" y="2" width="20" height="8" rx="2" ry="2" />
                <rect x="2" y="14" width="20" height="8" rx="2" ry="2" />
                <line x1="6" y1="6" x2="6.01" y2="6" />
                <line x1="6" y1="18" x2="6.01" y2="18" />
              </svg>
            )
          }
        ].map((cat) => {
          const isActive = activeCategories[cat.id];
          const isOpen = leftActivePopup === cat.id;

          return (
            <div
              key={cat.id}
              className="relative"
              onMouseEnter={() => setLeftActivePopup(cat.id)}
              onMouseLeave={() => setLeftActivePopup(null)}
            >
              <button
                onClick={() => handleToggleCategory(cat.id)}
                className={`w-9 h-9 rounded-full flex items-center justify-center transition-all duration-200 cursor-pointer ${isActive
                    ? "text-white bg-white/10"
                    : "text-white/30 hover:text-white/60 hover:bg-white/5"
                  }`}
                title={cat.label}
              >
                {cat.icon}
              </button>

              {/* Checklist Popup */}
              {isOpen && (
                <div className="absolute left-12 top-0 z-50 w-56 rounded-xl bg-black border border-white/10 shadow-2xl p-3 space-y-3 overflow-hidden">
                  {/* HUD corner lines */}
                  <div className="absolute top-1.5 left-1.5 w-2 h-2 border-t border-l border-white/30 pointer-events-none" />
                  <div className="absolute top-1.5 right-1.5 w-2 h-2 border-t border-r border-white/30 pointer-events-none" />
                  <div className="absolute bottom-1.5 left-1.5 w-2 h-2 border-b border-l border-white/30 pointer-events-none" />
                  <div className="absolute bottom-1.5 right-1.5 w-2 h-2 border-b border-r border-white/30 pointer-events-none" />

                  <div className="flex items-center justify-between pb-1 border-b border-white/10 relative z-10">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-white/50 font-mono">
                      {cat.label}
                    </span>
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={isActive}
                        onChange={() => handleToggleCategory(cat.id)}
                        className="rounded bg-transparent border-white/20 text-white focus:ring-0 h-3.5 w-3.5 cursor-pointer accent-white"
                      />
                      <button
                        onClick={() => setLeftActivePopup(null)}
                        className="text-white/40 hover:text-white transition-colors text-xs leading-none"
                      >
                        ✕
                      </button>
                    </div>
                  </div>

                  {isActive && (
                    <div className="space-y-2 text-xs">
                      {cat.id === "aviation" && (
                        <>
                          {renderPopupCheck("aviationCommercial", "Commercial Flights")}
                          {renderPopupCheck("aviationPrivate", "Private General")}
                          {renderPopupCheck("aviationPrivateJets", "Private Business Jets")}
                          {renderPopupCheck("aviationMilitary", "Military Aviation")}
                        </>
                      )}
                      {cat.id === "military" && (
                        <>
                          {renderPopupCheck("militaryAirBases", "Air Force Bases")}
                          {renderPopupCheck("militaryNavalBases", "Naval Dockyards")}
                          {renderPopupCheck("militaryArmyBases", "Army Garrisons")}
                          {renderPopupCheck("militaryNuclear", "Nuclear Reactors")}
                          {renderPopupCheck("militaryRefineries", "Oil Refineries")}
                        </>
                      )}
                      {cat.id === "satellites" && (
                        <>
                          {renderPopupCheck("satellitesCommunication", "Communication Sats")}
                          {renderPopupCheck("satellitesGPS", "Navigation / GNSS")}
                          {renderPopupCheck("satellitesSpy", "Military Surveillance")}
                          {renderPopupCheck("satellitesScientific", "Research / Weather")}
                        </>
                      )}
                      {cat.id === "earthquakes" && (
                        <>
                          {renderPopupCheck("earthquakesMinor", "Minor (< M4.0)")}
                          {renderPopupCheck("earthquakesModerate", "Moderate (M4.0 - M5.5)")}
                          {renderPopupCheck("earthquakesMajor", "Major (> M5.5)")}
                        </>
                      )}
                      {cat.id === "conflicts" && (
                        <>
                          {renderPopupCheck("conflictsInterstate", "Border Conflicts")}
                          {renderPopupCheck("conflictsCivilWars", "Civil War Zones")}
                        </>
                      )}
                      {cat.id === "cctv" && (
                        <div className="space-y-2">
                          <div className="space-y-1">
                            {renderPopupCheck("cctvChokepoints", "Maritime Chokepoints")}
                            {renderPopupCheck("cctvCapitals", "Metropolitan Capitals")}
                            {renderPopupCheck("cctvPorts", "Industrial Ports")}
                          </div>
                          <div className="border-t border-white/5 pt-1.5 space-y-1 max-h-40 overflow-y-auto scrollbar-thin">
                            <span className="text-[8px] uppercase tracking-wider text-white/30 block mb-0.5 font-mono">Camera Feeds</span>
                            {mockCctvLocations.map((cam) => (
                              <button
                                key={cam.id}
                                onClick={() => {
                                  if (!activeCategories.cctv) {
                                    setActiveCategories(prev => ({ ...prev, cctv: true }));
                                  }
                                  handleSelectEntity(cam.id, "Cctv");
                                  setCameraTarget({
                                    lat: cam.lat,
                                    lon: cam.lon,
                                    height: 180000.0
                                  });
                                }}
                                className="w-full text-left px-1.5 py-0.5 rounded hover:bg-white/10 text-[10px] text-white/70 hover:text-white flex justify-between items-center transition-colors cursor-pointer font-mono"
                              >
                                <span className="truncate">{cam.name}</span>
                                <span className="text-[8px] text-emerald-400 bg-emerald-500/10 px-1 rounded uppercase font-bold shrink-0">LIVE</span>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                      {cat.id === "maritime" && (
                        <>
                          {renderPopupCheck("maritimeCargo", "Cargo Shipping")}
                          {renderPopupCheck("maritimeNavalVessels", "Naval Combatants")}
                          {renderPopupCheck("maritimeNavalBases", "Naval Bases")}
                          {renderPopupCheck("maritimeTradeRoutes", "Marine Trade Routes")}
                        </>
                      )}
                      {cat.id === "weather" && (
                        <>
                          {renderPopupCheck("weatherStations", "Weather Stations")}
                        </>
                      )}
                      {cat.id === "datacenters" && (
                        <>
                          {renderPopupCheck("datacentersHyperscale", "Hyperscale Cloud Nodes")}
                        </>
                      )}
                      {cat.id === "intelligence" && (
                        <div className="text-[10px] text-white/50 leading-relaxed font-mono p-1">
                          * Targeting system active. Click anywhere on the map to query the regional geopolitical report dossier.
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Right Sidebar Toolbar (Floating Toolbar) - Center Vertically & Solid Black */}
      <div className="right-toolbar-area fixed top-1/2 -translate-y-1/2 right-4 z-40 flex flex-col gap-1.5 bg-black border border-white/10 rounded-full py-2.5 px-1.5 shadow-2xl">
        {[
          { id: "search", label: "Search Database", icon: <FiSearch className="w-4 h-4" /> },
          { id: "news", label: "RSS Operations Feed", icon: <FiRss className="w-4 h-4" /> },
          { id: "markets", label: "Markets", icon: <FiTrendingUp className="w-4 h-4" /> },
          { id: "alerts", label: "Operations Log", icon: <FiInfo className="w-4 h-4" /> },
        ].map((panel) => {
          const isOpen = rightActivePanel === panel.id;
          return (
            <button
              key={panel.id}
              onClick={() => {
                setRightActivePanel(isOpen ? null : (panel.id as any));
              }}
              className={`w-9 h-9 rounded-full flex items-center justify-center transition-all duration-200 cursor-pointer ${isOpen
                  ? "text-white bg-white/10"
                  : "text-white/40 hover:text-white/70 hover:bg-white/5"
                }`}
              title={panel.label}
            >
              {panel.icon}
            </button>
          );
        })}
        {/* Draw Mode & Tools Button */}
        <button
          onClick={() => {
            if (activeDrawingTool) {
              setActiveDrawingTool(null);
            } else {
              setActiveDrawingTool("pencil");
            }
          }}
          className={`w-9 h-9 rounded-full flex items-center justify-center transition-all duration-200 cursor-pointer ${activeDrawingTool
              ? "text-emerald-400 bg-emerald-400/10 border border-emerald-500/30"
              : "text-white/40 hover:text-emerald-400/70 hover:bg-white/5"
            }`}
          title="Drawing Mode & Tools"
        >
          <FiEdit3 className="w-4 h-4" />
        </button>

        {/* Tactical Markers Symbol Palette Button */}
        <button
          onClick={() => setIsMarkerModalOpen(true)}
          className={`w-9 h-9 rounded-full flex items-center justify-center transition-all duration-200 cursor-pointer ${isPlacingMarker
              ? "text-emerald-400 bg-emerald-400/10 border border-emerald-500/30"
              : "text-white/40 hover:text-emerald-400/70 hover:bg-white/5"
            }`}
          title="Tactical Map Symbols Palette"
        >
          <FiMapPin className="w-4 h-4" />
        </button>

        {/* Measure Distance Button with Scale Icon */}
        <button
          onClick={() => setIsMeasuringDistance(!isMeasuringDistance)}
          className={`w-9 h-9 rounded-full flex items-center justify-center transition-all duration-200 cursor-pointer ${isMeasuringDistance
              ? "text-red-400 bg-red-400/10"
              : "text-white/40 hover:text-red-400/70 hover:bg-white/5"
            }`}
          title="Measure Geodesic Distance"
        >
          <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" className="w-4 h-4">
            <path d="M21.3 8.7L8.7 21.3c-.8.8-2 .8-2.8 0L2.3 17.7c-.8-.8-.8-2 0-2.8L14.9 2.3c.8-.8 2-.8 2.8 0l3.6 3.6c.8.8.8 2 0 2.8z" />
            <path d="M12 9l2 2M9 12l2 2M6 15l2 2M18 6l1.5 1.5" />
          </svg>
        </button>

        {/* Missile Simulator Button */}
        <button
          onClick={() => {
            setIsMissileModalOpen(true);
            setMissileLaunchCoord(null);
            setSelectedSimMissile(null);
            setIsMissilePlacementMode(false);
          }}
          className={`w-9 h-9 rounded-full flex items-center justify-center transition-all duration-200 cursor-pointer ${isSimActive
              ? "text-red-400 bg-red-400/10 border border-red-500/30"
              : "text-white/40 hover:text-red-400/70 hover:bg-white/5"
            }`}
          title="Missile Range Simulator"
        >
          <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" className="w-4.5 h-4.5">
            <path d="M12 2C12 2 9 5 9 13L6 17V21H18V17L15 13C15 5 12 2 12 2Z" fill="currentColor" fillOpacity="0.15" />
            <path d="M12 17V22M9 21V19M15 21V19" />
          </svg>
        </button>
      </div>

      {/* Slide-out Right Multi-panel Inspector Sidebar with style controls */}
      <Sidebar
        isOpen={rightActivePanel !== null}
        setIsOpen={(open) => {
          if (!open) setRightActivePanel(null);
        }}
        activePanel={rightActivePanel}
        onSelectSearchResult={handleSelectSearchResult}
        selectedEntity={selectedEntityDetail}
        selectedEntityType={selectedEntityType}
        onClearSelection={() => {
          setSelectedEntityId(null);
          setSelectedEntityType(null);
          setRightActivePanel("news"); // Default back to news on selection clear
        }}
        onFlyToEntity={handleFlyToEntity}
        areaAnalysisData={areaAnalysisData}
        onSelectAreaEntity={handleSelectAreaEntity}
        newsArticles={newsArticles}
        liveStats={liveStats}
        loadingNews={loadingNews}
        mapStyle={mapStyle}
        setMapStyle={setMapStyle}
      />

      {/* Tactical Symbols Side Drawer (Drag & Drop + 1-Click Placement) */}
      <TacticalSymbolDrawer
        isOpen={isMarkerModalOpen}
        onClose={() => setIsMarkerModalOpen(false)}
        onSelectSymbolForClick={(symbol) => {
          setSelectedMarkerSymbol(symbol);
          setIsPlacingMarker(true);
        }}
        selectedSymbol={selectedMarkerSymbol}
      />

      {/* Floating Small Horizontal Legend Overlay just above the bottom clock bar - Bottom Left */}
      <div className="absolute bottom-10 left-4 z-40 flex items-center gap-3.5 bg-black px-4 py-2.5 rounded-lg border border-white/10 text-[9px] text-white/50 select-none shadow-xl font-mono overflow-hidden">
        {/* HUD corner lines */}
        <div className="absolute top-1 left-1 w-1.5 h-1.5 border-t border-l border-white/30 pointer-events-none" />
        <div className="absolute top-1 right-1 w-1.5 h-1.5 border-t border-r border-white/30 pointer-events-none" />
        <div className="absolute bottom-1 left-1 w-1.5 h-1.5 border-b border-l border-white/30 pointer-events-none" />
        <div className="absolute bottom-1 right-1 w-1.5 h-1.5 border-b border-r border-white/30 pointer-events-none" />

        <span className="text-white/40 uppercase tracking-widest text-[8px] font-bold mr-1 relative z-10 font-bold">Legend:</span>
        <div className="flex items-center gap-1 relative z-10">
          <span className="text-sky-300">✈</span> Aviation
        </div>
        <div className="flex items-center gap-1">
          <span className="text-purple-400">❖</span> Satellite
        </div>
        <div className="flex items-center gap-1">
          <span className="text-white">🚢</span> Cargo
        </div>
        <div className="flex items-center gap-1">
          <span className="text-red-400">⚔</span> Warship
        </div>
        <div className="flex items-center gap-1">
          <span className="text-yellow-400">⛨</span> Base
        </div>
        <div className="flex items-center gap-1">
          <span className="text-amber-500">🌋</span> Seismic
        </div>
        <div className="flex items-center gap-1">
          <span className="text-emerald-400">👁</span> CCTV
        </div>
        <div className="flex items-center gap-1">
          <span className="text-emerald-500">⛃</span> DataCenter
        </div>
        <div className="flex items-center gap-1">
          <span className="text-yellow-300">☼</span> Weather
        </div>
      </div>

      {/* Missile Simulation Modal */}
      {isMissileModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="relative w-full max-w-2xl h-[550px] bg-black border border-white/10 flex flex-col p-6 shadow-2xl text-white">
            {/* Corner highlights for sci-fi HUD theme */}
            <div className="absolute top-0.5 left-0.5 w-2.5 h-2.5 border-t-2 border-l-2 border-white/40" />
            <div className="absolute top-0.5 right-0.5 w-2.5 h-2.5 border-t-2 border-r-2 border-white/40" />
            <div className="absolute bottom-0.5 left-0.5 w-2.5 h-2.5 border-b-2 border-l-2 border-white/40" />
            <div className="absolute bottom-0.5 right-0.5 w-2.5 h-2.5 border-b-2 border-r-2 border-white/40" />

            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <div className="flex items-center gap-2">
                <FiTarget className="w-5 h-5 text-red-500 animate-pulse" />
                <h2 className="text-sm font-mono uppercase tracking-widest font-bold">Select Missile System</h2>
              </div>
              <button
                onClick={() => setIsMissileModalOpen(false)}
                className="text-white/60 hover:text-white transition-colors duration-150"
              >
                <FiX className="w-5 h-5" />
              </button>
            </div>

            {/* Search inputs */}
            <div className="my-4 relative">
              <input
                type="text"
                placeholder="Search missiles by name, country, or type..."
                id="missile-search-input"
                className="w-full bg-black border border-white/20 rounded px-3 py-2 text-xs font-mono focus:border-red-500 focus:outline-none placeholder-white/35"
                onChange={(e) => {
                  const filter = e.target.value.toLowerCase();
                  const rows = document.querySelectorAll(".missile-item-row");
                  rows.forEach((row) => {
                    const text = row.textContent?.toLowerCase() || "";
                    if (text.includes(filter)) {
                      (row as HTMLElement).style.display = "flex";
                    } else {
                      (row as HTMLElement).style.display = "none";
                    }
                  });
                }}
              />
            </div>

            {/* Scrollable list */}
            <div className="flex-1 overflow-y-auto pr-1 border border-white/5 rounded divide-y divide-white/5">
              {missiles.map((m) => (
                <div
                  key={m.id}
                  onClick={() => {
                    setSelectedSimMissile(m);
                    setIsMissileModalOpen(false);
                    setIsMissilePlacementMode(true);
                  }}
                  className="missile-item-row flex items-center justify-between p-3 hover:bg-red-950/20 hover:border-red-500/20 border border-transparent transition-all duration-150 cursor-pointer text-xs font-mono"
                >
                  <div className="flex flex-col gap-0.5">
                    <span className="text-red-400 font-bold">{m.name}</span>
                    <span className="text-[10px] text-white/50">{m.type}</span>
                  </div>
                  <div className="text-right flex flex-col gap-0.5">
                    <span className="text-white/80">{m.country}</span>
                    <span className="text-white font-bold">{m.range_km.toLocaleString()} km</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-white/10 text-[10px] text-white/40 font-mono text-center">
              Clicking a missile system will engage Placement Mode. Select target location on the globe to deploy.
            </div>
          </div>
        </div>
      )}

      {/* Selected Missile HUD Overlay */}
      {selectedSimMissile && (
        <div className="fixed bottom-10 left-1/2 -translate-x-1/2 z-50 flex items-center gap-4 bg-black/95 border border-red-500/30 p-3.5 rounded shadow-2xl backdrop-blur-md">
          {/* Corner styling */}
          <div className="absolute top-0.5 left-0.5 w-1.5 h-1.5 border-t border-l border-red-500/40 pointer-events-none" />
          <div className="absolute top-0.5 right-0.5 w-1.5 h-1.5 border-t border-r border-red-500/40 pointer-events-none" />
          <div className="absolute bottom-0.5 left-0.5 w-1.5 h-1.5 border-b border-l border-red-500/40 pointer-events-none" />
          <div className="absolute bottom-0.5 right-0.5 w-1.5 h-1.5 border-b border-r border-red-500/40 pointer-events-none" />

          <div className="flex flex-col gap-0.5 text-[10px] font-mono leading-tight">
            <span className="text-red-500 font-bold uppercase tracking-widest text-[9px] flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping inline-block" />
              Missile Range Simulator Engaged
            </span>
            <span className="text-white text-xs font-bold">{selectedSimMissile.name} ({selectedSimMissile.type})</span>
            <span className="text-white/60">
              Country: <span className="text-white/90 font-medium">{selectedSimMissile.country}</span> •
              Range: <span className="text-red-400 font-bold">{selectedSimMissile.range_km} km</span>
            </span>
            <span className="text-[10px] mt-0.5">
              Status: <span className={isMissilePlacementMode ? "text-yellow-400 animate-pulse font-bold" : "text-emerald-400 font-bold"}>
                {isMissilePlacementMode
                  ? "PLACING: CLICK GLOBE FOR LAUNCH SITE"
                  : missileLaunchCoord
                    ? `LAUNCH MARKER DEPLOYED AT [${missileLaunchCoord.lat.toFixed(4)}° N/S, ${missileLaunchCoord.lon.toFixed(4)}° E/W]`
                    : "ENGAGED"
                }
              </span>
            </span>
          </div>

          <button
            onClick={() => {
              setSelectedSimMissile(null);
              setMissileLaunchCoord(null);
              setIsMissilePlacementMode(false);
            }}
            className="px-3 py-1.5 rounded-sm bg-red-950/30 border border-red-500/50 hover:bg-red-950/70 text-white font-mono text-[9px] uppercase tracking-wider transition-all duration-150 cursor-pointer shrink-0"
          >
            Reset Simulation
          </button>
        </div>
      )}

      {/* Thin Bottom Status Bar - Solid Black */}
      <div className="fixed bottom-0 left-0 right-0 h-7 z-50 bg-black border-t border-white/10 flex items-center justify-between px-4 text-[10px] text-white/50 select-none font-mono">
        {/* Left Side: System status & live database counters */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5 font-bold tracking-wider text-emerald-400 shrink-0">
            <span className="relative flex h-1.5 w-1.5">
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-400"></span>
            </span>
            SYSTEM STATUS: LIVE
          </div>
          <span className="text-white/10">|</span>
          <div className="flex gap-3 text-white/35 text-[9px] shrink-0">
            <span>SATELLITES: {liveStats?.satellites || 0}</span>
            <span>AIRCRAFT: {liveStats?.aircraft || 0}</span>
            <span>AIRPORTS: {liveStats?.airports || 0}</span>
          </div>
        </div>

        {/* Center Side: Scrolling Marquee Event Ticker */}
        <div className="flex-1 mx-8 overflow-hidden relative h-full flex items-center">
          <div className="absolute inset-y-0 left-0 w-8 bg-gradient-to-r from-black/40 to-transparent z-10 pointer-events-none" />
          <div className="absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-black/40 to-transparent z-10 pointer-events-none" />
          <div className="animate-marquee hover:[animation-play-state:paused] flex items-center gap-8 text-[9px] text-white/30">
            <span>{marqueeText}</span>
          </div>
        </div>

        {/* Right Side: World Timezones */}
        <div className="flex items-center gap-3 text-[9px] text-white/35 shrink-0">
          <span>UTC {currentTime.toISOString().substring(11, 19)}</span>
          <span>EST {currentTime.toLocaleTimeString("en-US", { timeZone: "America/New_York", hour12: false, hour: "2-digit", minute: "2-digit", second: "2-digit" })}</span>
          <span>GMT {currentTime.toLocaleTimeString("en-US", { timeZone: "Europe/London", hour12: false, hour: "2-digit", minute: "2-digit", second: "2-digit" })}</span>
          <span>JST {currentTime.toLocaleTimeString("en-US", { timeZone: "Asia/Tokyo", hour12: false, hour: "2-digit", minute: "2-digit", second: "2-digit" })}</span>
        </div>
      </div>
    </div>
  );
}

export default App;

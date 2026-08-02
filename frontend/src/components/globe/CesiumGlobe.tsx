import React from "react";
import * as Cesium from "cesium";
import "cesium/Build/Cesium/Widgets/widgets.css";
import { api } from "../../services/api";
import type {
  Satellite,
  Aircraft,
  Airport,
  MilitaryInstallation,
  NuclearFacility,
  Earthquake,
  ConflictZone,
  Ship,
  Missile
} from "../../services/api";
import type { LayerState } from "../sidebar/LayerManager";
import { GLOBAL_TRADE_ROUTES, NAVAL_PATROL_ROUTES } from "../../services/tradeRoutes";
import type { OilRefinery, TradeRoute } from "../../services/tradeRoutes";
import { CountryCentroids } from "../../services/geopoliticsService";
import type { DrawingType, DrawingObject } from "../../services/drawingsService";
import type { TacticalMarker, TacticalSymbolType } from "../../services/tacticalMarkersService";
import { tacticalMarkersService } from "../../services/tacticalMarkersService";

interface CesiumGlobeProps {
  // Layer states
  layerState: LayerState;
  // Datasets
  satellites: Satellite[];
  aircraft: Aircraft[];
  airports: Airport[];
  military: MilitaryInstallation[];
  nuclear: NuclearFacility[];
  earthquakes: Earthquake[];
  conflicts: ConflictZone[];
  ships: Ship[];
  cctv: any[];
  refineries: OilRefinery[];
  tradeRoutes: TradeRoute[];
  isMeasuringDistance: boolean;
  // Selected Entity State
  selectedEntityType: "Satellite" | "Aircraft" | "Airport" | "Military Installation" | "Nuclear Facility" | "Earthquake" | "Conflict Zone" | "Cctv" | "CountryIntelligence" | "Cargo Ship" | "Naval Vessel" | "Oil Refinery" | "Marine Route" | null;
  selectedEntityId: string | null;
  onSelectEntity: (id: string, type: "Satellite" | "Aircraft" | "Airport" | "Military Installation" | "Nuclear Facility" | "Earthquake" | "Conflict Zone" | "Cctv" | "CountryIntelligence" | "Cargo Ship" | "Naval Vessel" | "Oil Refinery" | "Marine Route") => void;
  // Selected flight path
  aircraftRoute: [number, number, number][];
  // Map settings
  mapStyle: string;
  showBorders: boolean;
  showGrid: boolean;
  showTerrain: boolean;
  showAtmosphere: boolean;
  showLighting: boolean;
  showClouds: boolean;
  flyToTrigger: number;
  cameraTarget: { lat: number; lon: number; height: number } | null;
  onCameraMove?: (lat: number, lon: number) => void;

  // Missile Simulation Props
  selectedSimMissile: Missile | null;
  isMissilePlacementMode: boolean;
  missileLaunchCoord: { lat: number; lon: number } | null;
  onPlaceMissile?: (lat: number, lon: number) => void;

  // Drawing & Tactical Marker Props
  activeTool?: DrawingType | "marker" | "select" | null;
  selectedColor?: string;
  strokeWidth?: number;
  drawings?: DrawingObject[];
  onAddDrawing?: (drawing: DrawingObject) => void;
  onUpdateDrawing?: (drawing: DrawingObject) => void;
  onDeleteDrawing?: (id: string) => void;
  selectedDrawingId?: string | null;
  onSelectDrawing?: (id: string | null) => void;

  tacticalMarkers?: TacticalMarker[];
  onAddMarker?: (marker: TacticalMarker) => void;
  onUpdateMarker?: (marker: TacticalMarker) => void;
  onDeleteMarker?: (id: string) => void;
  selectedMarkerSymbol?: TacticalSymbolType;
  selectedMarkerLabel?: string;
  selectedMarkerColor?: string;
  isPlacingMarker?: boolean;
  onFinishPlacingMarker?: () => void;

  onCircleCompleted?: (center: { lat: number; lon: number }, radiusMeters: number) => void;
  onCircleRadiusChange?: (radiusMeters: number | null) => void;
}

export const CesiumGlobe: React.FC<CesiumGlobeProps> = ({
  layerState,
  satellites,
  aircraft,
  airports,
  military,
  nuclear,
  earthquakes,
  conflicts,
  ships,
  cctv,
  refineries,
  tradeRoutes,
  isMeasuringDistance,
  selectedEntityType,
  selectedEntityId,
  onSelectEntity,
  aircraftRoute,
  mapStyle,
  showBorders: _showBorders,
  showGrid,
  showTerrain,
  showAtmosphere,
  showLighting,
  showClouds,
  flyToTrigger,
  cameraTarget,
  onCameraMove,

  selectedSimMissile,
  isMissilePlacementMode,
  missileLaunchCoord,
  onPlaceMissile,

  // Drawing & Tactical Marker props
  activeTool,
  selectedColor = "#ef4444",
  strokeWidth = 3,
  drawings = [],
  onAddDrawing,
  onUpdateDrawing: _onUpdateDrawing,
  onDeleteDrawing: _onDeleteDrawing,
  selectedDrawingId: _selectedDrawingId,
  onSelectDrawing: _onSelectDrawing,

  tacticalMarkers = [],
  onAddMarker,
  onUpdateMarker: _onUpdateMarker,
  onDeleteMarker: _onDeleteMarker,
  selectedMarkerSymbol = "pin",
  selectedMarkerLabel = "",
  selectedMarkerColor = "#ef4444",
  isPlacingMarker = false,
  onFinishPlacingMarker,

  onCircleCompleted,
  onCircleRadiusChange,
}) => {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const viewerRef = React.useRef<Cesium.Viewer | null>(null);
  const billboardCollectionRef = React.useRef<Cesium.BillboardCollection | null>(null);
  const activeBillboardsRef = React.useRef<Map<string, Cesium.Billboard>>(new Map());
  const labelsLayersRef = React.useRef<Cesium.ImageryLayer[]>([]);
  const gridLayerRef = React.useRef<Cesium.ImageryLayer | null>(null);
  const bordersDataSourceRef = React.useRef<Cesium.GeoJsonDataSource | null>(null);
  const cloudsLayerRef = React.useRef<Cesium.ImageryLayer | null>(null);
  const drawingsDataSourceRef = React.useRef<Cesium.CustomDataSource | null>(null);
  const tacticalMarkersDataSourceRef = React.useRef<Cesium.CustomDataSource | null>(null);

  // Data refs so the one-time init hover handler always reads current data
  const satellitesRef = React.useRef(satellites);
  const aircraftRef = React.useRef(aircraft);
  const airportsRef = React.useRef(airports);
  const militaryRef = React.useRef(military);
  const nuclearRef = React.useRef(nuclear);
  const earthquakesRef = React.useRef(earthquakes);
  const conflictsRef = React.useRef(conflicts);
  const cctvRef = React.useRef(cctv);
  const shipsRef = React.useRef(ships);
  const refineriesRef = React.useRef(refineries);
  const tradeRoutesRef = React.useRef(tradeRoutes);
  const onSelectEntityRef = React.useRef(onSelectEntity);
  const layerStateRef = React.useRef(layerState);

  // Drawing & Marker refs
  const activeToolRef = React.useRef(activeTool);
  const selectedColorRef = React.useRef(selectedColor);
  const strokeWidthRef = React.useRef(strokeWidth);
  const isPlacingMarkerRef = React.useRef(isPlacingMarker);
  const selectedMarkerSymbolRef = React.useRef(selectedMarkerSymbol);
  const selectedMarkerLabelRef = React.useRef(selectedMarkerLabel);
  const selectedMarkerColorRef = React.useRef(selectedMarkerColor);
  const onAddDrawingRef = React.useRef(onAddDrawing);
  const onAddMarkerRef = React.useRef(onAddMarker);
  const onFinishPlacingMarkerRef = React.useRef(onFinishPlacingMarker);
  const onCircleCompletedRef = React.useRef(onCircleCompleted);
  const onCircleRadiusChangeRef = React.useRef(onCircleRadiusChange);

  React.useEffect(() => { activeToolRef.current = activeTool; }, [activeTool]);
  React.useEffect(() => { selectedColorRef.current = selectedColor; }, [selectedColor]);
  React.useEffect(() => { strokeWidthRef.current = strokeWidth; }, [strokeWidth]);
  React.useEffect(() => { isPlacingMarkerRef.current = isPlacingMarker; }, [isPlacingMarker]);
  React.useEffect(() => { selectedMarkerSymbolRef.current = selectedMarkerSymbol; }, [selectedMarkerSymbol]);
  React.useEffect(() => { selectedMarkerLabelRef.current = selectedMarkerLabel; }, [selectedMarkerLabel]);
  React.useEffect(() => { selectedMarkerColorRef.current = selectedMarkerColor; }, [selectedMarkerColor]);
  React.useEffect(() => { onAddDrawingRef.current = onAddDrawing; }, [onAddDrawing]);
  React.useEffect(() => { onAddMarkerRef.current = onAddMarker; }, [onAddMarker]);
  React.useEffect(() => { onFinishPlacingMarkerRef.current = onFinishPlacingMarker; }, [onFinishPlacingMarker]);
  React.useEffect(() => { onCircleCompletedRef.current = onCircleCompleted; }, [onCircleCompleted]);
  React.useEffect(() => { onCircleRadiusChangeRef.current = onCircleRadiusChange; }, [onCircleRadiusChange]);

  // Lock camera rotation while drawing mode is active
  React.useEffect(() => {
    const viewer = viewerRef.current;
    if (!viewer || viewer.isDestroyed() || !viewer.scene || !viewer.scene.screenSpaceCameraController) return;
    const controller = viewer.scene.screenSpaceCameraController;
    if (activeTool && activeTool !== "select") {
      controller.enableRotate = false;
      controller.enableTranslate = false;
    } else {
      controller.enableRotate = true;
      controller.enableTranslate = true;
    }
  }, [activeTool]);

  // Keep refs in sync with latest props
  React.useEffect(() => { satellitesRef.current = satellites; }, [satellites]);
  React.useEffect(() => { aircraftRef.current = aircraft; }, [aircraft]);
  React.useEffect(() => { airportsRef.current = airports; }, [airports]);
  React.useEffect(() => { militaryRef.current = military; }, [military]);
  React.useEffect(() => { nuclearRef.current = nuclear; }, [nuclear]);
  React.useEffect(() => { earthquakesRef.current = earthquakes; }, [earthquakes]);
  React.useEffect(() => { conflictsRef.current = conflicts; }, [conflicts]);
  React.useEffect(() => { shipsRef.current = ships; }, [ships]);
  React.useEffect(() => { cctvRef.current = cctv; }, [cctv]);
  React.useEffect(() => { refineriesRef.current = refineries; }, [refineries]);
  React.useEffect(() => { tradeRoutesRef.current = tradeRoutes; }, [tradeRoutes]);
  React.useEffect(() => { onSelectEntityRef.current = onSelectEntity; }, [onSelectEntity]);
  React.useEffect(() => { layerStateRef.current = layerState; }, [layerState]);

  const [scaleLabel, setScaleLabel] = React.useState("5000 km");
  const [scaleWidth, setScaleWidth] = React.useState(120);

  // SVGs for tactical icons
  const satelliteIconSvg = `
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <rect x="2" y="9" width="4" height="6" rx="1"/>
    <rect x="18" y="9" width="4" height="6" rx="1"/>
    <line x1="6" y1="12" x2="9" y2="12"/>
    <line x1="15" y1="12" x2="18" y2="12"/>
    <rect x="9" y="8" width="6" height="8" rx="1"/>
    <circle cx="12" cy="12" r="1.5"/>
  </svg>`;

  const aircraftIconSvg = `
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#3B82F6" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
    <path d="M21 16V14L13 9V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9L2 14v2l8-2.5V19l-2 1.5V22l5.5-1.5 5.5 1.5v-1.5L14 19v-7.5L21 16z" fill="#3B82F6" fill-opacity="0.2"/>
  </svg>`;

  const airportIconSvg = `
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#06B6D4" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="12" cy="12" r="10" />
    <path d="M16 13v-2l-4-2.5V6a1 1 0 0 0-2 0v2.5L6 11v2l4-1v2.5l-1.5 1V17l2.5-.5 2.5.5v-1.5l-1.5-1V12z" fill="#06B6D4"/>
  </svg>`;

  const militaryAirbaseIconSvg = `
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#EF4444" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M12 2v8l7 3v2l-7-2v6l3 2v1l-3-1-3 1v-1l3-2v-6l-7 2v-2l7-3z" fill="#EF4444" fill-opacity="0.25"/>
  </svg>`;

  const militaryNavalIconSvg = `
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#EF4444" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="12" cy="5" r="3" fill="#EF4444" fill-opacity="0.25"/>
    <line x1="12" y1="8" x2="12" y2="22"/>
    <line x1="9" y1="12" x2="15" y2="12"/>
    <path d="M5 12a7 7 0 0 0 14 0"/>
  </svg>`;

  const militaryArmyIconSvg = `
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#EF4444" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M4 21V9l3-3 3 3v12M20 21V9l-3-3-3 3v12M10 21v-5a2 2 0 0 1 4 0v5" fill="#EF4444" fill-opacity="0.25"/>
  </svg>`;

  const militaryGeneralIconSvg = `
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#EF4444" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" fill="#EF4444" fill-opacity="0.25"/>
  </svg>`;

  const nuclearIconSvg = `
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#EAB308" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="12" cy="12" r="3" fill="#EAB308" />
    <path d="M12 12 L12 4 A 8 8 0 0 1 18.93 8 Z M12 12 L18.93 16 A 8 8 0 0 1 12 20 Z M12 12 L5.07 16 A 8 8 0 0 1 5.07 8 Z" fill="#EAB308" fill-opacity="0.3" />
  </svg>`;

  const earthquakeIconSvg = `
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#F59E0B" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M2 12h3l2-5 3 10 2-8 2 6 3-3h5" />
  </svg>`;

  const conflictIconSvg = `
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#A855F7" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M14.5 17.5L3 6V3h3l11.5 11.5M9.5 17.5L21 6V3h-3L6.5 14.5" />
  </svg>`;

  const civilWarIconSvg = `
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#991B1B" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" fill="#991B1B" fill-opacity="0.25"/>
    <line x1="12" y1="8" x2="12" y2="12"/>
    <line x1="12" y1="16" x2="12.01" y2="16"/>
  </svg>`;

  // SVG for selected satellite billboard
  const satelliteSvg = `
  <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48">
    <rect x="2" y="18" width="12" height="12" rx="1.5" fill="#0B132B" stroke="#00EBFF" stroke-width="1.5"/>
    <line x1="8" y1="18" x2="8" y2="30" stroke="#00EBFF" stroke-width="1"/>
    <line x1="2" y1="24" x2="14" y2="24" stroke="#00EBFF" stroke-width="1"/>
    <line x1="14" y1="24" x2="20" y2="24" stroke="#00EBFF" stroke-width="2"/>
    <rect x="34" y="18" width="12" height="12" rx="1.5" fill="#0B132B" stroke="#00EBFF" stroke-width="1.5"/>
    <line x1="40" y1="18" x2="40" y2="30" stroke="#00EBFF" stroke-width="1"/>
    <line x1="34" y1="24" x2="46" y2="24" stroke="#00EBFF" stroke-width="1"/>
    <line x1="28" y1="24" x2="34" y2="24" stroke="#00EBFF" stroke-width="2"/>
    <polygon points="20,18 28,18 31,21 31,27 28,30 20,30 17,27 17,21" fill="#1C2541" stroke="#00EBFF" stroke-width="2"/>
    <circle cx="24" cy="24" r="3" fill="#00EBFF"/>
    <line x1="24" y1="18" x2="24" y2="12" stroke="#FFFFFF" stroke-width="1.5"/>
    <circle cx="24" cy="12" r="1.5" fill="#FFFFFF"/>
    <path d="M20,30 L28,30 L30,35 L18,35 Z" fill="#3A506B" stroke="#FFFFFF" stroke-width="1.5"/>
    <line x1="24" y1="35" x2="24" y2="40" stroke="#FFFFFF" stroke-width="1"/>
    <path d="M21,40 Q24,38 27,40" fill="none" stroke="#FFFFFF" stroke-width="1.5" stroke-linecap="round"/>
  </svg>
  `;

  const cctvIconSvg = `
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#22C55E" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" fill="#22C55E" fill-opacity="0.25"/>
    <circle cx="12" cy="13" r="4" fill="#111215" stroke="#22C55E" stroke-width="2"/>
    <circle cx="12" cy="13" r="1.5" fill="#22C55E"/>
  </svg>`;

  const cargoIconSvg = `
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#F59E0B" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M2 20h20v2H2z" fill="#F59E0B" fill-opacity="0.2"/>
    <path d="M2 17h20l-2-7H4z" fill="#F59E0B" fill-opacity="0.25"/>
    <rect x="6" y="7" width="4" height="4" fill="#F59E0B"/>
    <rect x="14" y="7" width="4" height="4" fill="#F59E0B"/>
  </svg>`;

  const navalIconSvg = `
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#EF4444" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M2 20h20l-1.5-6h-17z" fill="#EF4444" fill-opacity="0.25"/>
    <path d="M7 14V9l5-3 5 3v5" fill="#EF4444" fill-opacity="0.1"/>
    <line x1="12" y1="6" x2="12" y2="2"/>
  </svg>`;

  const satelliteIconUrl = React.useMemo(() => `data:image/svg+xml;utf8,${encodeURIComponent(satelliteIconSvg)}`, [satelliteIconSvg]);
  const aircraftIconUrl = React.useMemo(() => `data:image/svg+xml;utf8,${encodeURIComponent(aircraftIconSvg)}`, [aircraftIconSvg]);
  const airportIconUrl = React.useMemo(() => `data:image/svg+xml;utf8,${encodeURIComponent(airportIconSvg)}`, [airportIconSvg]);
  const militaryAirbaseIconUrl = React.useMemo(() => `data:image/svg+xml;utf8,${encodeURIComponent(militaryAirbaseIconSvg)}`, [militaryAirbaseIconSvg]);
  const militaryNavalIconUrl = React.useMemo(() => `data:image/svg+xml;utf8,${encodeURIComponent(militaryNavalIconSvg)}`, [militaryNavalIconSvg]);
  const militaryArmyIconUrl = React.useMemo(() => `data:image/svg+xml;utf8,${encodeURIComponent(militaryArmyIconSvg)}`, [militaryArmyIconSvg]);
  const militaryGeneralIconUrl = React.useMemo(() => `data:image/svg+xml;utf8,${encodeURIComponent(militaryGeneralIconSvg)}`, [militaryGeneralIconSvg]);
  const nuclearIconUrl = React.useMemo(() => `data:image/svg+xml;utf8,${encodeURIComponent(nuclearIconSvg)}`, [nuclearIconSvg]);
  const earthquakeIconUrl = React.useMemo(() => `data:image/svg+xml;utf8,${encodeURIComponent(earthquakeIconSvg)}`, [earthquakeIconSvg]);
  const conflictIconUrl = React.useMemo(() => `data:image/svg+xml;utf8,${encodeURIComponent(conflictIconSvg)}`, [conflictIconSvg]);
  const civilWarIconUrl = React.useMemo(() => `data:image/svg+xml;utf8,${encodeURIComponent(civilWarIconSvg)}`, [civilWarIconSvg]);
  const selectedSatelliteIconUrl = React.useMemo(() => `data:image/svg+xml;utf8,${encodeURIComponent(satelliteSvg)}`, [satelliteSvg]);
  const cctvIconUrl = React.useMemo(() => `data:image/svg+xml;utf8,${encodeURIComponent(cctvIconSvg)}`, [cctvIconSvg]);
  const cargoIconUrl = React.useMemo(() => `data:image/svg+xml;utf8,${encodeURIComponent(cargoIconSvg)}`, [cargoIconSvg]);
  const navalIconUrl = React.useMemo(() => `data:image/svg+xml;utf8,${encodeURIComponent(navalIconSvg)}`, [navalIconSvg]);

  const refineryIconSvg = `
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#FF7700" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M4 22V4c0-.5.2-1 .6-1.4C5 2.2 5.5 2 6 2h4c.5 0 1 .2 1.4.6.4.4.6.9.6 1.4v18" fill="#FF7700" fill-opacity="0.2"/>
    <path d="M12 22v-6c0-.5.2-1 .6-1.4.4-.4.9-.6 1.4-.6h4c.5 0 1 .2 1.4.6.4.4.6.9.6 1.4v6"/>
    <path d="M16 10h4"/>
    <path d="M16 6h4"/>
    <path d="M6 8h4"/>
    <path d="M6 14h4"/>
  </svg>`;
  const refineryIconUrl = React.useMemo(() => `data:image/svg+xml;utf8,${encodeURIComponent(refineryIconSvg)}`, [refineryIconSvg]);

  // Hover Tooltip Overlay State
  const [tooltip, setTooltip] = React.useState<{
    x: number;
    y: number;
    visible: boolean;
    title: string;
    sub: string;
  }>({ x: 0, y: 0, visible: false, title: "", sub: "" });

  // Access token set
  React.useEffect(() => {
    const token = import.meta.env.VITE_CESIUM_ION_TOKEN;
    if (token) {
      Cesium.Ion.defaultAccessToken = token;
    }
  }, []);

  const bordersGeoJsonRef = React.useRef<any>(null);
  React.useEffect(() => {
    fetch("http://127.0.0.1:8000/api/borders")
      .then(res => res.json())
      .then(data => {
        bordersGeoJsonRef.current = data;
      })
      .catch(err => console.error("Error loading borders GeoJSON:", err));
  }, []);

  // Initialize Viewer
  React.useEffect(() => {
    if (!containerRef.current) return;

    const viewer = new Cesium.Viewer(containerRef.current, {
      animation: false,
      timeline: false,
      fullscreenButton: false,
      geocoder: false,
      homeButton: false,
      infoBox: false,
      sceneModePicker: false,
      selectionIndicator: false,
      navigationHelpButton: false,
      navigationInstructionsInitiallyVisible: false,
      baseLayerPicker: false,
      requestRenderMode: false,
      skyAtmosphere: new Cesium.SkyAtmosphere(),
      skyBox: false,
    });

    const drawingsDs = new Cesium.CustomDataSource("drawingsDS");
    const tacticalMarkersDs = new Cesium.CustomDataSource("tacticalMarkersDS");
    viewer.dataSources.add(drawingsDs);
    viewer.dataSources.add(tacticalMarkersDs);
    drawingsDataSourceRef.current = drawingsDs;
    tacticalMarkersDataSourceRef.current = tacticalMarkersDs;

    const scene = viewer.scene;
    const globe = scene.globe;

    scene.backgroundColor = Cesium.Color.BLACK;
    if (scene.moon) scene.moon.show = false;
    if (scene.sun) scene.sun.show = false;

    globe.enableLighting = showLighting;
    globe.showGroundAtmosphere = showAtmosphere;
    scene.fog.enabled = showAtmosphere;

    // Inertia configuration for smooth Google Earth feel
    scene.screenSpaceCameraController.inertiaSpin = 0.85;
    scene.screenSpaceCameraController.inertiaTranslate = 0.85;
    scene.screenSpaceCameraController.inertiaZoom = 0.80;

    scene.screenSpaceCameraController.enableInputs = true;
    scene.screenSpaceCameraController.enableZoom = true;
    scene.screenSpaceCameraController.enableRotate = true;
    scene.screenSpaceCameraController.enableTranslate = true;
    scene.screenSpaceCameraController.enableTilt = true;
    scene.screenSpaceCameraController.enableLook = false;
    scene.screenSpaceCameraController.maximumZoomDistance = 25000000.0;
    scene.screenSpaceCameraController.minimumZoomDistance = 10000.0;

    // Enable trackpad/touchpad pinch-to-zoom and 2-finger zoom gestures
    scene.screenSpaceCameraController.zoomEventTypes = [
      Cesium.CameraEventType.WHEEL,
      Cesium.CameraEventType.PINCH,
    ];
    scene.screenSpaceCameraController.tiltEventTypes = [
      Cesium.CameraEventType.MIDDLE_DRAG,
      Cesium.CameraEventType.PINCH,
      { eventType: Cesium.CameraEventType.RIGHT_DRAG, modifier: Cesium.KeyboardEventModifier.CTRL },
    ];

    // GPU Billboard Collection
    const billboardCollection = scene.primitives.add(new Cesium.BillboardCollection());
    billboardCollectionRef.current = billboardCollection;

    // View set over Atlantic
    viewer.camera.setView({
      destination: Cesium.Cartesian3.fromDegrees(-40.0, 35.0, 15000000.0),
    });

    viewerRef.current = viewer;

    // Point-in-polygon helpers for geopolitical dossier
    const isPointInPolygon = (point: [number, number], polygon: [number, number][]) => {
      const x = point[0], y = point[1];
      let inside = false;
      for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
        const xi = polygon[i][0], yi = polygon[i][1];
        const xj = polygon[j][0], yj = polygon[j][1];
        const intersect = ((yi > y) !== (yj > y))
          && (x < (xj - xi) * (y - yi) / (yj - yi) + xi);
        if (intersect) inside = !inside;
      }
      return inside;
    };

    const checkPointInFeature = (point: [number, number], geometry: any): boolean => {
      if (!geometry) return false;
      if (geometry.type === "Polygon") {
        const rings = geometry.coordinates;
        if (rings && rings.length > 0) {
          return isPointInPolygon(point, rings[0]);
        }
      } else if (geometry.type === "MultiPolygon") {
        const polygons = geometry.coordinates;
        if (polygons) {
          for (const polygon of polygons) {
            if (polygon && polygon.length > 0) {
              if (isPointInPolygon(point, polygon[0])) {
                return true;
              }
            }
          }
        }
      }
      return false;
    };

    const findCountryAtCoordinates = (lon: number, lat: number) => {
      if (bordersGeoJsonRef.current && bordersGeoJsonRef.current.features) {
        const point: [number, number] = [lon, lat];
        for (const feature of bordersGeoJsonRef.current.features) {
          if (feature.geometry) {
            const matched = checkPointInFeature(point, feature.geometry);
            if (matched) {
              const props = feature.properties || {};
              const code = props.ISO_A3 || props.iso_a3 || props.ADM0_A3 || props.adm0_a3;
              const name = props.NAME || props.name || props.SOVEREIGNT || props.sovereignt;
              if (code || name) {
                return { code: code || name, name };
              }
            }
          }
        }
      }

      // Centroid fallback
      let closestCountry = null;
      let minDistance = Number.POSITIVE_INFINITY;
      for (const centroid of CountryCentroids) {
        const dLon = lon - centroid.lon;
        const dLat = lat - centroid.lat;
        const dist = dLon * dLon + dLat * dLat;
        if (dist < minDistance) {
          minDistance = dist;
          closestCountry = centroid;
        }
      }
      return closestCountry;
    };

    const pickGlobeCoordinate = (windowPosition: Cesium.Cartesian2) => {
      const ray = viewer.camera.getPickRay(windowPosition);
      let cartesian = ray ? scene.globe.pick(ray, scene) : undefined;
      if (!cartesian) {
        cartesian = viewer.camera.pickEllipsoid(windowPosition, scene.globe.ellipsoid) || undefined;
      }
      if (!cartesian) return null;
      const carto = Cesium.Cartographic.fromCartesian(cartesian);
      return {
        lat: Cesium.Math.toDegrees(carto.latitude),
        lon: Cesium.Math.toDegrees(carto.longitude),
        cartesian,
      };
    };

    let activeDrawingPoints: { lat: number; lon: number; cartesian: Cesium.Cartesian3 }[] = [];
    let activeDrawingCenter: { lat: number; lon: number; cartesian: Cesium.Cartesian3 } | null = null;
    let tempPreviewEntity: Cesium.Entity | null = null;
    let isPencilMouseDown = false;
    let currentRadiusMeters = 0;
    let draggingMarkerEntity: Cesium.Entity | null = null;

    const handler = new Cesium.ScreenSpaceEventHandler(scene.canvas);

    // 1. LEFT_DOWN: Pencil drawing start OR Marker Drag Start
    handler.setInputAction((click: any) => {
      const pickedObject = scene.pick(click.position);
      if (Cesium.defined(pickedObject) && pickedObject.id instanceof Cesium.Entity) {
        const ent = pickedObject.id;
        if (ent.id && ent.id.startsWith("marker-")) {
          draggingMarkerEntity = ent;
          scene.screenSpaceCameraController.enableRotate = false;
          scene.screenSpaceCameraController.enableTranslate = false;
          return;
        }
      }

      if (activeToolRef.current === "pencil") {
        isPencilMouseDown = true;
        scene.screenSpaceCameraController.enableRotate = false;
        scene.screenSpaceCameraController.enableTranslate = false;
        const coord = pickGlobeCoordinate(click.position);
        if (coord) {
          activeDrawingPoints = [coord];
        }
      }
    }, Cesium.ScreenSpaceEventType.LEFT_DOWN);

    // 2. MOUSE_MOVE: Rubber-band preview OR Marker Dragging
    handler.setInputAction((movement: any) => {
      // Dragging existing tactical marker
      if (draggingMarkerEntity) {
        const coord = pickGlobeCoordinate(movement.endPosition);
        if (coord) {
          draggingMarkerEntity.position = coord.cartesian as any;
        }
        return;
      }

      // Drawing active tool rubber-banding
      if (activeToolRef.current && activeToolRef.current !== "select") {
        const coord = pickGlobeCoordinate(movement.endPosition);
        if (coord) {
          if (activeToolRef.current === "circle" && activeDrawingCenter) {
            currentRadiusMeters = Cesium.Cartesian3.distance(activeDrawingCenter.cartesian, coord.cartesian);
            onCircleRadiusChangeRef.current?.(currentRadiusMeters);

            if (!tempPreviewEntity) {
              const centerPos = Cesium.Cartesian3.fromDegrees(activeDrawingCenter.lon, activeDrawingCenter.lat);
              tempPreviewEntity = viewer.entities.add({
                position: centerPos,
                ellipse: {
                  semiMajorAxis: new Cesium.CallbackProperty(() => Math.max(currentRadiusMeters, 10), false) as any,
                  semiMinorAxis: new Cesium.CallbackProperty(() => Math.max(currentRadiusMeters, 10), false) as any,
                  material: Cesium.Color.fromCssColorString(selectedColorRef.current || "#ef4444").withAlpha(0.25),
                  outline: true,
                  outlineColor: Cesium.Color.fromCssColorString(selectedColorRef.current || "#ef4444"),
                  outlineWidth: strokeWidthRef.current || 3,
                  heightReference: Cesium.HeightReference.CLAMP_TO_GROUND,
                },
              });
            }
          } else if (activeToolRef.current === "pencil" && isPencilMouseDown) {
            activeDrawingPoints.push(coord);
            if (!tempPreviewEntity) {
              tempPreviewEntity = viewer.entities.add({
                polyline: {
                  positions: new Cesium.CallbackProperty(() => activeDrawingPoints.map(p => p.cartesian), false) as any,
                  width: strokeWidthRef.current || 3,
                  material: Cesium.Color.fromCssColorString(selectedColorRef.current || "#ef4444"),
                  clampToGround: true,
                },
              });
            }
          }
        }
      }
    }, Cesium.ScreenSpaceEventType.MOUSE_MOVE);

    // 3. LEFT_UP: Finish Pencil drawing OR Finish Marker Drag
    handler.setInputAction((click: any) => {
      if (draggingMarkerEntity) {
        const coord = pickGlobeCoordinate(click.position);
        if (coord) {
          // Update persistent marker location
          const markerId = draggingMarkerEntity.id;
          const currentMarkers = tacticalMarkersService.loadMarkers();
          const updatedMarkers = currentMarkers.map((m: TacticalMarker) => {
            if (m.id === markerId) {
              return { ...m, lat: coord.lat, lon: coord.lon };
            }
            return m;
          });
          tacticalMarkersService.saveMarkers(updatedMarkers);
        }
        draggingMarkerEntity = null;
        if (!activeToolRef.current) {
          scene.screenSpaceCameraController.enableRotate = true;
          scene.screenSpaceCameraController.enableTranslate = true;
        }
        return;
      }

      if (activeToolRef.current === "pencil" && isPencilMouseDown) {
        isPencilMouseDown = false;
        if (activeDrawingPoints.length >= 2) {
          const newDrawing: DrawingObject = {
            id: `draw-${Date.now()}`,
            type: "pencil",
            name: `Freehand ${new Date().toLocaleTimeString()}`,
            color: selectedColorRef.current || "#ef4444",
            strokeWidth: strokeWidthRef.current || 3,
            fillOpacity: 0.25,
            positions: activeDrawingPoints.map(p => ({ lat: p.lat, lon: p.lon })),
            createdAt: Date.now(),
          };
          onAddDrawingRef.current?.(newDrawing);
        }
        activeDrawingPoints = [];
        if (tempPreviewEntity) {
          viewer.entities.remove(tempPreviewEntity);
          tempPreviewEntity = null;
        }
        if (!activeToolRef.current) {
          scene.screenSpaceCameraController.enableRotate = true;
          scene.screenSpaceCameraController.enableTranslate = true;
        }
      }
    }, Cesium.ScreenSpaceEventType.LEFT_UP);

    // 4. LEFT_CLICK: Shape Click Creation OR Entity Selection
    handler.setInputAction((click: any) => {
      if (draggingMarkerEntity) return;

      // Check Tactical Marker Placement Mode
      if (isPlacingMarkerRef.current || activeToolRef.current === "marker") {
        const coord = pickGlobeCoordinate(click.position);
        if (coord) {
          const newMarker: TacticalMarker = {
            id: `marker-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
            symbolType: selectedMarkerSymbolRef.current || "pin",
            name: selectedMarkerLabelRef.current || selectedMarkerSymbolRef.current?.toUpperCase() || "MARKER",
            lat: coord.lat,
            lon: coord.lon,
            color: selectedMarkerColorRef.current || "#ef4444",
            createdAt: Date.now(),
          };
          onAddMarkerRef.current?.(newMarker);
          onFinishPlacingMarkerRef.current?.();
        }
        return;
      }

      // Check Active Drawing Tool Mode
      const currentTool = activeToolRef.current;
      if (currentTool && currentTool !== "select") {
        const coord = pickGlobeCoordinate(click.position);
        if (!coord) return;

        const colorStr = selectedColorRef.current || "#ef4444";
        const weight = strokeWidthRef.current || 3;

        if (currentTool === "circle") {
          if (!activeDrawingCenter) {
            activeDrawingCenter = coord;
            activeDrawingPoints = [coord];
          } else {
            const radiusMeters = Math.max(Cesium.Cartesian3.distance(activeDrawingCenter.cartesian, coord.cartesian), 100);
            const newCircle: DrawingObject = {
              id: `draw-${Date.now()}`,
              type: "circle",
              name: `Circle Target (${(radiusMeters / 1000).toFixed(1)} km)`,
              color: colorStr,
              strokeWidth: weight,
              fillOpacity: 0.25,
              positions: [{ lat: activeDrawingCenter.lat, lon: activeDrawingCenter.lon }],
              center: { lat: activeDrawingCenter.lat, lon: activeDrawingCenter.lon },
              radiusMeters,
              createdAt: Date.now(),
            };
            onAddDrawingRef.current?.(newCircle);
            onCircleCompletedRef.current?.({ lat: activeDrawingCenter.lat, lon: activeDrawingCenter.lon }, radiusMeters);
            onCircleRadiusChangeRef.current?.(null);

            activeDrawingCenter = null;
            activeDrawingPoints = [];
            if (tempPreviewEntity) {
              viewer.entities.remove(tempPreviewEntity);
              tempPreviewEntity = null;
            }
          }
          return;
        }

        if (currentTool === "line" || currentTool === "rectangle") {
          if (activeDrawingPoints.length === 0) {
            activeDrawingPoints = [coord];
          } else {
            const pt1 = activeDrawingPoints[0];
            const pt2 = coord;
            const newDrawing: DrawingObject = {
              id: `draw-${Date.now()}`,
              type: currentTool,
              name: `${currentTool === "line" ? "Line" : "Rectangle"} ${new Date().toLocaleTimeString()}`,
              color: colorStr,
              strokeWidth: weight,
              fillOpacity: 0.25,
              positions: [
                { lat: pt1.lat, lon: pt1.lon },
                { lat: pt2.lat, lon: pt2.lon },
              ],
              createdAt: Date.now(),
            };
            onAddDrawingRef.current?.(newDrawing);
            activeDrawingPoints = [];
            if (tempPreviewEntity) {
              viewer.entities.remove(tempPreviewEntity);
              tempPreviewEntity = null;
            }
          }
          return;
        }

        if (currentTool === "polyline" || currentTool === "polygon") {
          activeDrawingPoints.push(coord);
          return;
        }
      }

      // Default Entity Pick
      const pickedObject = scene.pick(click.position);
      if (Cesium.defined(pickedObject)) {
        const payload = pickedObject.primitive ? pickedObject.primitive.id : null;
        if (payload && payload.id && payload.type) {
          onSelectEntityRef.current(payload.id, payload.type);
          return;
        }

        const entity = pickedObject.id;
        if (entity instanceof Cesium.Entity) {
          if (entity.id && entity.id.startsWith("route-entity-") && entity.properties) {
            const routeProps = entity.properties.getValue(viewer.clock.currentTime);
            onSelectEntityRef.current(routeProps.id, "Marine Route");
            return;
          }
        }
      }

      // If intelligence mode is active, try to fetch clicked coordinates and dossier
      if (layerStateRef.current?.intelligence) {
        const position = viewer.camera.pickEllipsoid(click.position);
        if (position) {
          const cartographic = Cesium.Cartographic.fromCartesian(position);
          const lon = Cesium.Math.toDegrees(cartographic.longitude);
          const lat = Cesium.Math.toDegrees(cartographic.latitude);
          const country = findCountryAtCoordinates(lon, lat);
          if (country) {
            onSelectEntityRef.current(country.code || country.name, "CountryIntelligence");
          }
        }
      }
    }, Cesium.ScreenSpaceEventType.LEFT_CLICK);

    // Freehand Pencil Mouse Down/Up
    handler.setInputAction((click: any) => {
      if (activeToolRef.current === "pencil") {
        isPencilMouseDown = true;
        const coord = pickGlobeCoordinate(click.position);
        if (coord) {
          activeDrawingPoints = [coord];
        }
      }
    }, Cesium.ScreenSpaceEventType.LEFT_DOWN);

    handler.setInputAction(() => {
      if (activeToolRef.current === "pencil" && isPencilMouseDown) {
        isPencilMouseDown = false;
        if (activeDrawingPoints.length >= 2) {
          const newDrawing: DrawingObject = {
            id: `draw-${Date.now()}`,
            type: "pencil",
            name: `Freehand ${new Date().toLocaleTimeString()}`,
            color: selectedColorRef.current || "#ef4444",
            strokeWidth: strokeWidthRef.current || 3,
            fillOpacity: 0.25,
            positions: activeDrawingPoints.map(p => ({ lat: p.lat, lon: p.lon })),
            createdAt: Date.now(),
          };
          onAddDrawingRef.current?.(newDrawing);
        }
        activeDrawingPoints = [];
        if (tempPreviewEntity) {
          viewer.entities.remove(tempPreviewEntity);
          tempPreviewEntity = null;
        }
      }
    }, Cesium.ScreenSpaceEventType.LEFT_UP);

    // Right Click / Double Click to finish multi-point shape
    const finishMultiPoint = () => {
      const tool = activeToolRef.current;
      if ((tool === "polyline" || tool === "polygon") && activeDrawingPoints.length >= 2) {
        const newDrawing: DrawingObject = {
          id: `draw-${Date.now()}`,
          type: tool,
          name: `${tool === "polyline" ? "Polyline" : "Polygon"} ${new Date().toLocaleTimeString()}`,
          color: selectedColorRef.current || "#ef4444",
          strokeWidth: strokeWidthRef.current || 3,
          fillOpacity: 0.25,
          positions: activeDrawingPoints.map(p => ({ lat: p.lat, lon: p.lon })),
          createdAt: Date.now(),
        };
        onAddDrawingRef.current?.(newDrawing);
      }
      activeDrawingPoints = [];
      if (tempPreviewEntity) {
        viewer.entities.remove(tempPreviewEntity);
        tempPreviewEntity = null;
      }
    };

    handler.setInputAction(finishMultiPoint, Cesium.ScreenSpaceEventType.RIGHT_CLICK);
    handler.setInputAction(finishMultiPoint, Cesium.ScreenSpaceEventType.LEFT_DOUBLE_CLICK);

    // Mouse Move Hover handler
    let hoveredPrimitive: any = null;
    handler.setInputAction((movement: any) => {
      const pickedObject = scene.pick(movement.endPosition);
      if (Cesium.defined(pickedObject)) {
        const primitive = pickedObject.primitive;
        let payload = primitive ? primitive.id : null;
        const entity = pickedObject.id;

        let isRoute = false;
        let routeProps: any = null;

        if (entity instanceof Cesium.Entity && entity.id && entity.id.startsWith("route-entity-") && entity.properties) {
          isRoute = true;
          routeProps = entity.properties.getValue(viewer.clock.currentTime);
          payload = { id: routeProps.id, type: "Marine Route" };
        }

        if (payload && payload.id && payload.type) {
          // Hover size highlight
          if (hoveredPrimitive !== primitive) {
            if (hoveredPrimitive) {
              if (hoveredPrimitive instanceof Cesium.Billboard) {
                hoveredPrimitive.width = getIconSize(hoveredPrimitive.id.type);
                hoveredPrimitive.height = getIconSize(hoveredPrimitive.id.type);
              } else if (hoveredPrimitive.pixelSize !== undefined) {
                hoveredPrimitive.pixelSize = getBasePixelSize(hoveredPrimitive.id.type);
              }
            }
            hoveredPrimitive = primitive;
            if (primitive instanceof Cesium.Billboard) {
              primitive.width = getIconSize(payload.type) + 4;
              primitive.height = getIconSize(payload.type) + 4;
            } else if (primitive.pixelSize !== undefined) {
              primitive.pixelSize = getBasePixelSize(payload.type) + 3;
            }
            document.body.style.cursor = "pointer";
          }

          // Look up information to display in hover tooltip
          let title = "Unknown Entity";
          let sub = "";

          if (payload.type === "Satellite") {
            const ent = satellitesRef.current.find(s => s.id === payload.id);
            if (ent) {
              title = ent.name;
              sub = ent.country;
            }
          } else if (payload.type === "Aircraft") {
            const ent = aircraftRef.current.find(a => a.icao24 === payload.id);
            if (ent) {
              title = `Flight ${ent.callsign}`;
              sub = `Origin: ${ent.origin}`;
            }
          } else if (payload.type === "Airport") {
            const ent = airportsRef.current.find(ap => ap.id === payload.id);
            if (ent) {
              title = ent.name;
              sub = `ICAO: ${ent.icao}`;
            }
          } else if (payload.type === "Military Installation") {
            const ent = militaryRef.current.find(m => m.id === payload.id);
            if (ent) {
              title = ent.name;
              sub = `Base Country: ${ent.country}`;
            }
          } else if (payload.type === "Nuclear Facility") {
            const ent = nuclearRef.current.find(n => n.id === payload.id);
            if (ent) {
              title = ent.name;
              sub = `Type: ${ent.type} • ${ent.country}`;
            }
          } else if (payload.type === "Earthquake") {
            const ent = earthquakesRef.current.find(e => e.id === payload.id);
            if (ent) {
              title = `Magnitude ${ent.magnitude}`;
              sub = ent.location;
            }
          } else if (payload.type === "Conflict Zone") {
            const ent = conflictsRef.current.find(c => c.id === payload.id);
            if (ent) {
              title = ent.region;
              sub = `${ent.type} in ${ent.country}`;
            }
          } else if (payload.type === "Cctv") {
            const ent = cctvRef.current.find(c => c.id === payload.id);
            if (ent) {
              title = ent.name;
              sub = `Live Monitor • ${ent.country}`;
            }
          } else if (payload.type === "Cargo Ship" || payload.type === "Naval Vessel") {
            const ent = shipsRef.current.find(s => s.id === payload.id);
            if (ent) {
              title = ent.name;
              sub = `Flag: ${ent.country} • Speed: ${ent.speed.toFixed(1)} kn`;
            }
          } else if (payload.type === "Oil Refinery") {
            const ent = refineriesRef.current.find(r => r.id === payload.id);
            if (ent) {
              title = ent.name;
              sub = `Capacity: ${ent.capacity_bpd} bpd • ${ent.country}`;
            }
          } else if (payload.type === "Marine Route" && isRoute) {
            title = routeProps.name;
            sub = routeProps.description;
          }

          setTooltip({
            x: movement.endPosition.x,
            y: movement.endPosition.y - 45,
            visible: true,
            title,
            sub
          });
        }
      } else {
        if (hoveredPrimitive) {
          if (hoveredPrimitive instanceof Cesium.Billboard) {
            hoveredPrimitive.width = getIconSize(hoveredPrimitive.id.type);
            hoveredPrimitive.height = getIconSize(hoveredPrimitive.id.type);
          } else if (hoveredPrimitive.pixelSize !== undefined) {
            hoveredPrimitive.pixelSize = getBasePixelSize(hoveredPrimitive.id.type);
          }
          hoveredPrimitive = null;
          document.body.style.cursor = "default";
        }
        setTooltip(prev => ({ ...prev, visible: false }));
      }
    }, Cesium.ScreenSpaceEventType.MOUSE_MOVE);

    const cameraChangeListener = () => {
      try {
        const cameraHeight = viewer.camera.positionCartographic.height;
        const showLabels = cameraHeight < 2000000.0;
        if (labelsLayersRef.current) {
          labelsLayersRef.current.forEach((layer) => {
            layer.show = showLabels;
          });
        }

        // Dynamic scale level calculation
        let label = "5000 km";
        let width = 120;
        if (cameraHeight > 15000000) {
          label = "5000 km"; width = 120;
        } else if (cameraHeight > 8000000) {
          label = "2000 km"; width = 110;
        } else if (cameraHeight > 4000000) {
          label = "1000 km"; width = 100;
        } else if (cameraHeight > 2000000) {
          label = "500 km"; width = 90;
        } else if (cameraHeight > 1000000) {
          label = "200 km"; width = 85;
        } else if (cameraHeight > 500000) {
          label = "100 km"; width = 80;
        } else if (cameraHeight > 200000) {
          label = "50 km"; width = 75;
        } else if (cameraHeight > 80000) {
          label = "20 km"; width = 70;
        } else if (cameraHeight > 30000) {
          label = "10 km"; width = 65;
        } else if (cameraHeight > 10000) {
          label = "5 km"; width = 60;
        } else {
          label = "1 km"; width = 50;
        }
        setScaleLabel(label);
        setScaleWidth(width);
      } catch (e) { }
    };
    viewer.camera.changed.addEventListener(cameraChangeListener);

    // Center reporter
    const moveEndListener = () => {
      if (onCameraMove) {
        const centerCartesian = viewer.camera.pickEllipsoid(
          new Cesium.Cartesian2(
            viewer.canvas.clientWidth / 2,
            viewer.canvas.clientHeight / 2
          )
        );
        if (centerCartesian) {
          const cartographic = Cesium.Cartographic.fromCartesian(centerCartesian);
          onCameraMove(
            Cesium.Math.toDegrees(cartographic.latitude),
            Cesium.Math.toDegrees(cartographic.longitude)
          );
        }
      }
    };
    viewer.camera.moveEnd.addEventListener(moveEndListener);

    return () => {
      handler.destroy();
      viewer.camera.changed.removeEventListener(cameraChangeListener);
      viewer.camera.moveEnd.removeEventListener(moveEndListener);
      viewer.destroy();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Run once — data updates are handled by the billboard update effect via refs

  // Keep track of measurement entities
  const measurementEntitiesRef = React.useRef<Cesium.Entity[]>([]);
  const measurementStartRef = React.useRef<Cesium.Cartesian3 | null>(null);
  const tempLineEntityRef = React.useRef<Cesium.Entity | null>(null);

  React.useEffect(() => {
    const viewer = viewerRef.current;
    if (!viewer || viewer.isDestroyed() || !viewer.canvas) return;

    const cleanMeasurement = () => {
      if (viewer && !viewer.isDestroyed() && viewer.entities) {
        measurementEntitiesRef.current.forEach((ent) => {
          try {
            viewer.entities.remove(ent);
          } catch (e) { }
        });
        if (tempLineEntityRef.current) {
          try {
            viewer.entities.remove(tempLineEntityRef.current);
          } catch (e) { }
          tempLineEntityRef.current = null;
        }
      }
      measurementEntitiesRef.current = [];
      measurementStartRef.current = null;
    };

    if (!isMeasuringDistance) {
      cleanMeasurement();
      return;
    }

    const canvas = viewer.canvas;
    const originalCursor = canvas.style.cursor;
    canvas.style.cursor = "crosshair";

    const handler = new Cesium.ScreenSpaceEventHandler(canvas);
    let tempEndPosition: Cesium.Cartesian3 | null = null;

    handler.setInputAction((click: any) => {
      const position = viewer.camera.pickEllipsoid(click.position);
      if (!position) return;

      if (!measurementStartRef.current) {
        measurementStartRef.current = position;
        const startPoint = viewer.entities.add({
          position: position,
          point: {
            pixelSize: 8,
            color: Cesium.Color.RED,
            outlineColor: Cesium.Color.WHITE,
            outlineWidth: 2,
            disableDepthTestDistance: Number.POSITIVE_INFINITY,
          },
        });
        measurementEntitiesRef.current.push(startPoint);

        tempLineEntityRef.current = viewer.entities.add({
          polyline: {
            positions: new Cesium.CallbackProperty(() => {
              if (!measurementStartRef.current) return [];
              return [measurementStartRef.current, tempEndPosition || measurementStartRef.current];
            }, false),
            width: 2,
            material: new Cesium.PolylineDashMaterialProperty({
              color: Cesium.Color.RED,
            }),
            arcType: Cesium.ArcType.GEODESIC,
          },
        });
      } else {
        const startPos = measurementStartRef.current;
        measurementStartRef.current = null;

        if (tempLineEntityRef.current) {
          viewer.entities.remove(tempLineEntityRef.current);
          tempLineEntityRef.current = null;
        }

        const endPoint = viewer.entities.add({
          position: position,
          point: {
            pixelSize: 8,
            color: Cesium.Color.RED,
            outlineColor: Cesium.Color.WHITE,
            outlineWidth: 2,
            disableDepthTestDistance: Number.POSITIVE_INFINITY,
          },
        });
        measurementEntitiesRef.current.push(endPoint);

        const cat1 = Cesium.Cartographic.fromCartesian(startPos);
        const cat2 = Cesium.Cartographic.fromCartesian(position);
        const geodesic = new Cesium.EllipsoidGeodesic(cat1, cat2);
        const distanceKm = geodesic.surfaceDistance / 1000.0;

        const polyline = viewer.entities.add({
          polyline: {
            positions: [startPos, position],
            width: 3,
            material: Cesium.Color.RED,
            arcType: Cesium.ArcType.GEODESIC,
          },
        });
        measurementEntitiesRef.current.push(polyline);

        const midpointCartographic = new Cesium.Cartographic(
          (cat1.longitude + cat2.longitude) / 2,
          (cat1.latitude + cat2.latitude) / 2,
          (cat1.height + cat2.height) / 2
        );
        const midpoint = Cesium.Cartographic.toCartesian(midpointCartographic);

        const label = viewer.entities.add({
          position: midpoint,
          label: {
            text: `${distanceKm.toFixed(1)} km`,
            font: "11px monospace",
            fillColor: Cesium.Color.WHITE,
            backgroundColor: Cesium.Color.fromCssColorString("#111215"),
            showBackground: true,
            backgroundPadding: new Cesium.Cartesian2(6, 4),
            pixelOffset: new Cesium.Cartesian2(0, -15),
            disableDepthTestDistance: Number.POSITIVE_INFINITY,
          },
        });
        measurementEntitiesRef.current.push(label);
      }
    }, Cesium.ScreenSpaceEventType.LEFT_CLICK);

    handler.setInputAction((movement: any) => {
      if (!measurementStartRef.current) return;
      const position = viewer.camera.pickEllipsoid(movement.endPosition);
      if (position) {
        tempEndPosition = position;
      }
    }, Cesium.ScreenSpaceEventType.MOUSE_MOVE);

    return () => {
      handler.destroy();
      canvas.style.cursor = originalCursor;
      cleanMeasurement();
    };
  }, [isMeasuringDistance]);

  // Handle missile placement mode interaction
  const ghostMarkerRef = React.useRef<Cesium.Entity | null>(null);
  React.useEffect(() => {
    const viewer = viewerRef.current;
    if (!viewer || viewer.isDestroyed() || !viewer.canvas) return;

    const clearGhost = () => {
      if (ghostMarkerRef.current) {
        try {
          viewer.entities.remove(ghostMarkerRef.current);
        } catch (e) { }
        ghostMarkerRef.current = null;
      }
    };

    if (!isMissilePlacementMode || !selectedSimMissile) {
      clearGhost();
      return;
    }

    const canvas = viewer.canvas;
    const originalCursor = canvas.style.cursor;
    canvas.style.cursor = "crosshair";

    // Add ghost entity
    let currentPos: Cesium.Cartesian3 | null = null;
    const ghost = viewer.entities.add({
      id: "ghost-launch-marker",
      position: new Cesium.CallbackProperty(() => currentPos || Cesium.Cartesian3.ZERO, false) as any,
      billboard: {
        image: `data:image/svg+xml;utf8,${encodeURIComponent(`
          <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#EF4444" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="10"/>
            <line x1="12" y1="2" x2="12" y2="22"/>
            <line x1="2" y1="12" x2="22" y2="12"/>
          </svg>
        `)}`,
        width: 32,
        height: 32,
        disableDepthTestDistance: Number.POSITIVE_INFINITY,
      }
    });
    ghostMarkerRef.current = ghost;

    const handler = new Cesium.ScreenSpaceEventHandler(canvas);

    handler.setInputAction((movement: any) => {
      const position = viewer.camera.pickEllipsoid(movement.endPosition);
      if (position) {
        currentPos = position;
      }
    }, Cesium.ScreenSpaceEventType.MOUSE_MOVE);

    handler.setInputAction((click: any) => {
      const position = viewer.camera.pickEllipsoid(click.position);
      if (position) {
        const cartographic = Cesium.Cartographic.fromCartesian(position);
        const lat = Cesium.Math.toDegrees(cartographic.latitude);
        const lon = Cesium.Math.toDegrees(cartographic.longitude);
        if (onPlaceMissile) {
          onPlaceMissile(lat, lon);
        }
      }
    }, Cesium.ScreenSpaceEventType.LEFT_CLICK);

    return () => {
      handler.destroy();
      canvas.style.cursor = originalCursor;
      clearGhost();
    };
  }, [isMissilePlacementMode, selectedSimMissile, onPlaceMissile]);

  // Render placed missile launch site and range circle
  const placedMissileEntitiesRef = React.useRef<Cesium.Entity[]>([]);
  React.useEffect(() => {
    const viewer = viewerRef.current;
    if (!viewer || viewer.isDestroyed() || !viewer.entities) return;

    // Clear previous simulation entities
    placedMissileEntitiesRef.current.forEach((ent) => {
      try {
        viewer.entities.remove(ent);
      } catch (e) { }
    });
    placedMissileEntitiesRef.current = [];

    if (missileLaunchCoord && selectedSimMissile) {
      const { lat, lon } = missileLaunchCoord;
      const rangeMeters = selectedSimMissile.range_km * 1000.0;

      // 1. Range circle
      const rangeCircle = viewer.entities.add({
        id: "missile-range-circle",
        position: Cesium.Cartesian3.fromDegrees(lon, lat),
        ellipse: {
          semiMajorAxis: rangeMeters,
          semiMinorAxis: rangeMeters,
          material: Cesium.Color.RED.withAlpha(0.20),
          outline: true,
          outlineColor: Cesium.Color.RED,
          outlineWidth: 2.0,
          height: 0,
          heightReference: Cesium.HeightReference.CLAMP_TO_GROUND,
        }
      });

      // 2. Launch marker
      const launchMarker = viewer.entities.add({
        id: "missile-launch-site",
        position: Cesium.Cartesian3.fromDegrees(lon, lat),
        billboard: {
          image: `data:image/svg+xml;utf8,${encodeURIComponent(`
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="#EF4444" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 2L2 22h20L12 2z"/>
              <circle cx="12" cy="14" r="2" fill="#FFFFFF"/>
            </svg>
          `)}`,
          width: 24,
          height: 24,
          disableDepthTestDistance: Number.POSITIVE_INFINITY,
        },
        label: {
          text: `${selectedSimMissile.name}\n(Range: ${selectedSimMissile.range_km} km)`,
          font: "10px monospace",
          fillColor: Cesium.Color.WHITE,
          backgroundColor: Cesium.Color.fromCssColorString("#111215").withAlpha(0.85),
          showBackground: true,
          backgroundPadding: new Cesium.Cartesian2(5, 3),
          pixelOffset: new Cesium.Cartesian2(0, -25),
          disableDepthTestDistance: Number.POSITIVE_INFINITY,
        }
      });

      placedMissileEntitiesRef.current = [rangeCircle, launchMarker];

      // Fly to the launch site
      viewer.camera.flyTo({
        destination: Cesium.Cartesian3.fromDegrees(lon, lat, Math.max(rangeMeters * 2.5, 500000.0)),
        duration: 1.5,
        easingFunction: Cesium.EasingFunction.QUADRATIC_IN_OUT,
      });
    }
  }, [missileLaunchCoord, selectedSimMissile]);

  // Handle atmosphere and lighting properties dynamically
  React.useEffect(() => {
    const viewer = viewerRef.current;
    if (!viewer || viewer.isDestroyed()) return;
    viewer.scene.globe.enableLighting = showLighting;
    viewer.scene.globe.showGroundAtmosphere = showAtmosphere;
    viewer.scene.fog.enabled = showAtmosphere;
  }, [showLighting, showAtmosphere]);

  // Handle Lat/Lon grid overlay dynamically
  React.useEffect(() => {
    const viewer = viewerRef.current;
    if (!viewer || viewer.isDestroyed()) return;

    if (showGrid) {
      if (!gridLayerRef.current) {
        const provider = new Cesium.GridImageryProvider({});
        gridLayerRef.current = viewer.imageryLayers.addImageryProvider(provider);
      } else {
        gridLayerRef.current.show = true;
      }
    } else {
      if (gridLayerRef.current) {
        gridLayerRef.current.show = false;
      }
    }
  }, [showGrid]);

  // Handle Clouds overlay dynamically
  React.useEffect(() => {
    const viewer = viewerRef.current;
    if (!viewer || viewer.isDestroyed()) return;

    if (showClouds) {
      if (!cloudsLayerRef.current) {
        const provider = new Cesium.UrlTemplateImageryProvider({
          url: "https://realearth.ssec.wisc.edu/tiles/global-ir-clouds/{z}/{x}/{y}.png",
          credit: "UW-Madison SSEC RealEarth",
        });
        cloudsLayerRef.current = viewer.imageryLayers.addImageryProvider(provider);
      } else {
        cloudsLayerRef.current.show = true;
      }
    } else {
      if (cloudsLayerRef.current) {
        cloudsLayerRef.current.show = false;
      }
    }
  }, [showClouds]);

  // Load and style country borders GeoJSON — always visible red outlines
  React.useEffect(() => {
    const viewer = viewerRef.current;
    if (!viewer || viewer.isDestroyed()) return;

    if (!bordersDataSourceRef.current) {
      // Load from backend — stroke-only to avoid PolygonGeometry crash on complex borders
      Cesium.GeoJsonDataSource.load("http://127.0.0.1:8000/api/borders", {
        stroke: Cesium.Color.RED,
        fill: Cesium.Color.TRANSPARENT,
        strokeWidth: 1.5,
        clampToGround: true,
      }).then((dataSource) => {
        if (viewerRef.current && !viewerRef.current.isDestroyed()) {
          const entities = dataSource.entities.values;
          for (let i = 0; i < entities.length; i++) {
            const entity = entities[i];
            if (entity.polygon) {
              // Show outline only, no fill
              entity.polygon.fill = new Cesium.ConstantProperty(false);
              entity.polygon.outline = new Cesium.ConstantProperty(true);
              entity.polygon.outlineColor = new Cesium.ConstantProperty(Cesium.Color.RED);
              entity.polygon.outlineWidth = new Cesium.ConstantProperty(1.5);
            }
            if (entity.polyline) {
              entity.polyline.material = new Cesium.ColorMaterialProperty(Cesium.Color.RED);
              entity.polyline.width = new Cesium.ConstantProperty(1.5);
            }
          }
          viewer.dataSources.add(dataSource);
          bordersDataSourceRef.current = dataSource;
          dataSource.show = true;
        }
      }).catch(err => console.warn("Failed to load borders:", err));
    }
  }, []);

  // Update Map Styles
  React.useEffect(() => {
    const viewer = viewerRef.current;
    if (!viewer || viewer.isDestroyed()) return;

    // Clear reference labels
    viewer.imageryLayers.removeAll();

    // Base Imagery
    if (mapStyle === "satellite" || mapStyle === "") {
      const provider = new Cesium.UrlTemplateImageryProvider({
        url: "https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
        minimumLevel: 0,
        maximumLevel: 18,
      });
      viewer.imageryLayers.addImageryProvider(provider);
    } else if (mapStyle === "dark") {
      const provider = new Cesium.UrlTemplateImageryProvider({
        url: "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png",
        subdomains: ["a", "b", "c", "d"],
        minimumLevel: 0,
        maximumLevel: 18,
      });
      viewer.imageryLayers.addImageryProvider(provider);
    } else {
      // OSM / Street map
      const provider = new Cesium.OpenStreetMapImageryProvider({
        url: "https://a.tile.openstreetmap.org/",
      });
      viewer.imageryLayers.addImageryProvider(provider);
    }

    // Boundaries & Transportation
    const boundariesProvider = new Cesium.UrlTemplateImageryProvider({
      url: "https://services.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}",
    });
    const boundariesLayer = viewer.imageryLayers.addImageryProvider(boundariesProvider);

    const currentHeight = viewer.camera.positionCartographic.height;
    boundariesLayer.show = currentHeight < 2000000.0;
    labelsLayersRef.current = [boundariesLayer];

    // Terrain provider
    if (showTerrain) {
      Cesium.createWorldTerrainAsync().then((provider) => {
        if (viewerRef.current && !viewerRef.current.isDestroyed() && showTerrain) {
          viewer.terrainProvider = provider;
        }
      }).catch(err => console.warn("Failed to load 3D terrain:", err));
    } else {
      viewer.terrainProvider = new Cesium.EllipsoidTerrainProvider();
    }
  }, [mapStyle, showTerrain]);

  // Re-populate GPU Billboard Collection according to active checked layers
  React.useEffect(() => {
    const billboardCollection = billboardCollectionRef.current;
    if (!billboardCollection) return;

    const currentBillboards = activeBillboardsRef.current;
    const nextBillboards = new Map<string, Cesium.Billboard>();

    // Helper to add or update a billboard
    const addOrUpdateBillboard = (id: string, type: string, lon: number, lat: number, alt: number, imageUrl: string, size: number, rotation: number = 0) => {
      const key = `${type}-${id}`;
      const position = Cesium.Cartesian3.fromDegrees(lon, lat, alt);

      let b = currentBillboards.get(key);
      if (b && billboardCollection.contains(b)) {
        // Update in-place
        b.position = position;
        b.width = size;
        b.height = size;
        b.rotation = rotation;
        b.image = imageUrl;
        nextBillboards.set(key, b);
        currentBillboards.delete(key);
      } else {
        // Create new
        try {
          const newB = billboardCollection.add({
            id: { id, type },
            position,
            image: imageUrl,
            width: size,
            height: size,
            rotation,
          });
          nextBillboards.set(key, newB);
        } catch (e) {
          console.warn("Failed to add billboard:", e);
        }
      }
    };

    // 1. Satellites
    if (layerState.satellites) {
      satellites.forEach((s) => {
        if (s.id === selectedEntityId && selectedEntityType === "Satellite") return; // Render selected differently
        addOrUpdateBillboard(s.id, "Satellite", s.lon, s.lat, s.alt * 1000.0, satelliteIconUrl, getIconSize("Satellite"));
      });
    }

    // 2. Aircraft
    if (layerState.aircraft) {
      aircraft.forEach((a) => {
        if (a.icao24 === selectedEntityId && selectedEntityType === "Aircraft") return;
        const rotationRad = a.heading ? -Cesium.Math.toRadians(a.heading) : 0.0;
        addOrUpdateBillboard(a.icao24, "Aircraft", a.lon, a.lat, a.alt, aircraftIconUrl, getIconSize("Aircraft"), rotationRad);
      });
    }

    // 3. Airports
    if (layerState.airports) {
      airports.forEach((ap) => {
        if (ap.id === selectedEntityId && selectedEntityType === "Airport") return;
        addOrUpdateBillboard(ap.id, "Airport", ap.lon, ap.lat, 0, airportIconUrl, getIconSize("Airport"));
      });
    }

    // 4. Military Installations
    if (layerState.military) {
      military.forEach((m) => {
        if (m.id === selectedEntityId && selectedEntityType === "Military Installation") return;

        let iconToUse = militaryGeneralIconUrl;
        if (m.type === "Air Base") {
          iconToUse = militaryAirbaseIconUrl;
        } else if (m.type === "Naval Base") {
          iconToUse = militaryNavalIconUrl;
        } else if (m.type === "Army Base") {
          iconToUse = militaryArmyIconUrl;
        }

        addOrUpdateBillboard(m.id, "Military Installation", m.lon, m.lat, 0, iconToUse, getIconSize("Military Installation"));
      });
    }

    // 5. Nuclear Facilities
    if (layerState.nuclear) {
      nuclear.forEach((n) => {
        if (n.id === selectedEntityId && selectedEntityType === "Nuclear Facility") return;
        addOrUpdateBillboard(n.id, "Nuclear Facility", n.lon, n.lat, 0, nuclearIconUrl, getIconSize("Nuclear Facility"));
      });
    }

    // 6. Earthquakes
    if (layerState.earthquakes) {
      earthquakes.forEach((e) => {
        if (e.id === selectedEntityId && selectedEntityType === "Earthquake") return;
        addOrUpdateBillboard(e.id, "Earthquake", e.lon, e.lat, 0, earthquakeIconUrl, getIconSize("Earthquake"));
      });
    }

    // 7. Conflict & Civil War Zones
    if (layerState.conflicts || layerState.civilWars) {
      conflicts.forEach((c) => {
        const isCivilWar = c.type === "Civil War Zone";
        if (isCivilWar && !layerState.civilWars) return;
        if (!isCivilWar && !layerState.conflicts) return;

        if (c.id === selectedEntityId && selectedEntityType === "Conflict Zone") return;

        addOrUpdateBillboard(c.id, "Conflict Zone", c.lon, c.lat, 0, isCivilWar ? civilWarIconUrl : conflictIconUrl, getIconSize("Conflict Zone"));
      });
    }

    // 8. CCTV Feeds
    if ((layerState as any).cctv && cctv) {
      cctv.forEach((c) => {
        if (c.id === selectedEntityId && selectedEntityType === "Cctv") return;
        addOrUpdateBillboard(c.id, "Cctv", c.lon, c.lat, 0, cctvIconUrl, getIconSize("Cctv"));
      });
    }

    // 8.5 Maritime Ships
    if (layerState.maritime && ships) {
      ships.forEach((s) => {
        if (s.id === selectedEntityId && (selectedEntityType === "Cargo Ship" || selectedEntityType === "Naval Vessel")) return;
        const iconToUse = s.type === "Naval Vessel" ? navalIconUrl : cargoIconUrl;
        const rotationRad = s.heading ? -Cesium.Math.toRadians(s.heading) : 0.0;
        addOrUpdateBillboard(s.id, s.type, s.lon, s.lat, 0, iconToUse, getIconSize(s.type), rotationRad);
      });
    }

    // 8.6 Oil Refineries
    if (refineries && refineries.length > 0) {
      refineries.forEach((r) => {
        if (r.id === selectedEntityId && selectedEntityType === "Oil Refinery") return;
        addOrUpdateBillboard(r.id, "Oil Refinery", r.lon, r.lat, 0, refineryIconUrl, getIconSize("Oil Refinery"));
      });
    }

    // Remove old billboards that are no longer active
    currentBillboards.forEach((b) => {
      try {
        billboardCollection.remove(b);
      } catch (e) { }
    });

    activeBillboardsRef.current = nextBillboards;
  }, [
    layerState,
    satellites,
    aircraft,
    airports,
    military,
    nuclear,
    earthquakes,
    conflicts,
    cctv,
    ships,
    refineries,
    selectedEntityId,
    selectedEntityType
  ]);

  // Load and style trade route polylines dynamically
  const tradeRouteEntitiesRef = React.useRef<Cesium.Entity[]>([]);
  React.useEffect(() => {
    const viewer = viewerRef.current;
    if (!viewer || viewer.isDestroyed() || !viewer.entities) return;

    // Clear previous route entities
    tradeRouteEntitiesRef.current.forEach((ent) => {
      try {
        viewer.entities.remove(ent);
      } catch (e) { }
    });
    tradeRouteEntitiesRef.current = [];

    if (tradeRoutes && tradeRoutes.length > 0) {
      const entities: Cesium.Entity[] = [];
      tradeRoutes.forEach((route) => {
        const flatCoords: number[] = [];
        route.coordinates.forEach(([lon, lat]: [number, number]) => {
          flatCoords.push(lon, lat);
        });

        const isNaval = route.type === "naval";
        const color = isNaval ? Cesium.Color.RED : Cesium.Color.fromCssColorString("#f59e0b");

        const entity = viewer.entities.add({
          id: `route-entity-${route.id}`,
          properties: new Cesium.PropertyBag({
            id: route.id,
            name: route.name,
            type: "Marine Route",
            description: route.description,
            routeType: route.type,
          }),
          polyline: {
            positions: Cesium.Cartesian3.fromDegreesArray(flatCoords),
            width: isNaval ? 2.0 : 1.5,
            material: isNaval
              ? new Cesium.PolylineDashMaterialProperty({
                color: color.withAlpha(0.65),
                dashLength: 16,
              })
              : new Cesium.PolylineDashMaterialProperty({
                color: color.withAlpha(0.65),
                dashLength: 12,
              }),
            clampToGround: true,
          },
        });
        entities.push(entity);
      });
      tradeRouteEntitiesRef.current = entities;
    }
  }, [layerState, tradeRoutes]);

  // Handle selected satellite graphics & aircraft route lines
  React.useEffect(() => {
    const viewer = viewerRef.current;
    if (!viewer || viewer.isDestroyed() || !viewer.entities) return;

    const clearSelectedGraphics = () => {
      try {
        viewer.entities.removeById("orbit-path");
        viewer.entities.removeById("selected-satellite-icon");
        viewer.entities.removeById("coverage-footprint");
        viewer.entities.removeById("selected-aircraft-path");
        viewer.entities.removeById("selected-general-marker");

        // Remove yellow footprints
        const yellowSwaths = viewer.entities.values.filter(
          (ent) => ent.id.toString().startsWith("coverage-yellow-")
        );
        yellowSwaths.forEach((ent) => viewer.entities.remove(ent));
      } catch (e) { }
    };

    clearSelectedGraphics();

    if (!selectedEntityId || !selectedEntityType) return;

    // Render details depending on type
    if (selectedEntityType === "Satellite") {
      // 1. Fetch satellite orbit and draw lines
      const activeSat = satellites.find(s => s.id === selectedEntityId);
      if (activeSat) {
        api.fetchSatelliteOrbit(selectedEntityId).then((data) => {
          try {
            if (viewerRef.current && !viewerRef.current.isDestroyed() && selectedEntityId === data.id) {
              // Orbit path
              if (data.orbit_path.length > 1) {
                const flatCoords: number[] = [];
                data.orbit_path.forEach(([lon, lat, alt]) => {
                  flatCoords.push(lon, lat, alt);
                });
                viewer.entities.add({
                  id: "orbit-path",
                  polyline: {
                    positions: Cesium.Cartesian3.fromDegreesArrayHeights(flatCoords),
                    width: 1.0,
                    material: Cesium.Color.WHITE.withAlpha(0.4),
                  },
                });
              }

              // Blueprint icon
              viewer.entities.add({
                id: "selected-satellite-icon",
                position: Cesium.Cartesian3.fromDegrees(data.lon, data.lat, data.alt * 1000.0),
                billboard: {
                  image: selectedSatelliteIconUrl,
                  width: 48,
                  height: 48,
                  disableDepthTestDistance: Number.POSITIVE_INFINITY,
                }
              });

              // Sensor cone footprint ellipse
              viewer.entities.add({
                id: "coverage-footprint",
                position: Cesium.Cartesian3.fromDegrees(data.lon, data.lat, 0),
                ellipse: {
                  semiMajorAxis: 150000.0,
                  semiMinorAxis: 150000.0,
                  material: Cesium.Color.RED.withAlpha(0.18),
                  outline: true,
                  outlineColor: Cesium.Color.RED.withAlpha(0.5),
                  outlineWidth: 1.0,
                  height: 0,
                  heightReference: Cesium.HeightReference.CLAMP_TO_GROUND,
                },
              });

              // Yellow future sweep dots
              const gt = data.ground_track;
              if (gt.next_3h && gt.next_3h.length > 0) {
                const next30m = gt.next_3h.slice(0, 15);
                next30m.forEach(([lon, lat], i) => {
                  if (i % 2 === 0) {
                    viewer.entities.add({
                      id: `coverage-yellow-${i}`,
                      position: Cesium.Cartesian3.fromDegrees(lon, lat, 0),
                      ellipse: {
                        semiMajorAxis: 150000.0,
                        semiMinorAxis: 150000.0,
                        material: Cesium.Color.YELLOW.withAlpha(0.1),
                        outline: true,
                        outlineColor: Cesium.Color.YELLOW.withAlpha(0.3),
                        outlineWidth: 0.5,
                        height: 0,
                        heightReference: Cesium.HeightReference.CLAMP_TO_GROUND,
                      },
                    });
                  }
                });
              }
            }
          } catch (err) { }
        });
      }
    } else if (selectedEntityType === "Aircraft") {
      // Render aircraft details & flight trajectory route
      const activeAir = aircraft.find(a => a.icao24 === selectedEntityId);
      if (activeAir) {
        // Draw path line
        if (aircraftRoute && aircraftRoute.length > 1) {
          const flatRoute: number[] = [];
          aircraftRoute.forEach(([lon, lat, alt]) => {
            flatRoute.push(lon, lat, alt);
          });
          viewer.entities.add({
            id: "selected-aircraft-path",
            polyline: {
              positions: Cesium.Cartesian3.fromDegreesArrayHeights(flatRoute),
              width: 2.0,
              material: Cesium.Color.fromCssColorString("#3B82F6"),
            }
          });
        }

        // Highlight active point
        viewer.entities.add({
          id: "selected-general-marker",
          position: Cesium.Cartesian3.fromDegrees(activeAir.lon, activeAir.lat, activeAir.alt),
          point: {
            pixelSize: 8,
            color: Cesium.Color.fromCssColorString("#3B82F6"),
            outlineColor: Cesium.Color.WHITE,
            outlineWidth: 1.5,
          }
        });
      }
    } else {
      // General highlighted markers for static objects (airports, military, earthquakes, nuclear, conflicts)
      let coords: [number, number] | null = null;
      let highlightColor = Cesium.Color.WHITE;

      if (selectedEntityType === "Airport") {
        const ent = airports.find(ap => ap.id === selectedEntityId);
        if (ent) { coords = [ent.lon, ent.lat]; highlightColor = Cesium.Color.fromCssColorString("#06B6D4"); }
      } else if (selectedEntityType === "Military Installation") {
        const ent = military.find(m => m.id === selectedEntityId);
        if (ent) { coords = [ent.lon, ent.lat]; highlightColor = Cesium.Color.fromCssColorString("#EF4444"); }
      } else if (selectedEntityType === "Nuclear Facility") {
        const ent = nuclear.find(n => n.id === selectedEntityId);
        if (ent) { coords = [ent.lon, ent.lat]; highlightColor = Cesium.Color.fromCssColorString("#EAB308"); }
      } else if (selectedEntityType === "Earthquake") {
        const ent = earthquakes.find(e => e.id === selectedEntityId);
        if (ent) { coords = [ent.lon, ent.lat]; highlightColor = Cesium.Color.fromCssColorString("#F59E0B"); }
      } else if (selectedEntityType === "Conflict Zone") {
        const ent = conflicts.find(c => c.id === selectedEntityId);
        if (ent) {
          coords = [ent.lon, ent.lat];
          highlightColor = Cesium.Color.fromCssColorString(ent.type === "Civil War Zone" ? "#991B1B" : "#A855F7");
        }
      } else if (selectedEntityType === "CountryIntelligence") {
        const centroid = CountryCentroids.find((c: any) => c.code === selectedEntityId || c.name === selectedEntityId);
        if (centroid) {
          coords = [centroid.lon, centroid.lat];
          highlightColor = Cesium.Color.RED;
        }
      } else if (selectedEntityType === "Cargo Ship" || selectedEntityType === "Naval Vessel") {
        const ent = ships.find(s => s.id === selectedEntityId);
        if (ent) {
          coords = [ent.lon, ent.lat];
          highlightColor = selectedEntityType === "Naval Vessel" ? Cesium.Color.RED : Cesium.Color.fromCssColorString("#F59E0B");
        }
      } else if (selectedEntityType === "Oil Refinery") {
        const ent = refineries.find(r => r.id === selectedEntityId);
        if (ent) {
          coords = [ent.lon, ent.lat];
          highlightColor = Cesium.Color.fromCssColorString("#FF7700");
        }
      } else if (selectedEntityType === "Marine Route") {
        const ent = [...GLOBAL_TRADE_ROUTES, ...NAVAL_PATROL_ROUTES].find(r => r.id === selectedEntityId);
        if (ent && ent.coordinates.length > 0) {
          const midIndex = Math.floor(ent.coordinates.length / 2);
          coords = ent.coordinates[midIndex];
          highlightColor = ent.type === "naval" ? Cesium.Color.RED : Cesium.Color.fromCssColorString("#f59e0b");
        }
      }

      if (coords) {
        if (selectedEntityType !== "Marine Route") {
          viewer.entities.add({
            id: "selected-general-marker",
            position: Cesium.Cartesian3.fromDegrees(coords[0], coords[1], 0),
            point: {
              pixelSize: 9,
              color: highlightColor,
              outlineColor: Cesium.Color.WHITE,
              outlineWidth: 2.0,
              disableDepthTestDistance: Number.POSITIVE_INFINITY,
            }
          });
        }

        // Dynamic coverage ellipse for conflicts to show tension boundary
        if (selectedEntityType === "Conflict Zone") {
          viewer.entities.add({
            id: "coverage-footprint",
            position: Cesium.Cartesian3.fromDegrees(coords[0], coords[1], 0),
            ellipse: {
              semiMajorAxis: 200000.0, // 200km radius circle represent tension
              semiMinorAxis: 200000.0,
              material: highlightColor.withAlpha(0.12),
              outline: true,
              outlineColor: highlightColor.withAlpha(0.4),
              outlineWidth: 1.0,
              height: 0,
              heightReference: Cesium.HeightReference.CLAMP_TO_GROUND,
            }
          });
        } else if (selectedEntityType === "Oil Refinery") {
          viewer.entities.add({
            id: "coverage-footprint",
            position: Cesium.Cartesian3.fromDegrees(coords[0], coords[1], 0),
            ellipse: {
              semiMajorAxis: 50000.0, // 50km zone
              semiMinorAxis: 50000.0,
              material: highlightColor.withAlpha(0.1),
              outline: true,
              outlineColor: highlightColor.withAlpha(0.35),
              outlineWidth: 1.0,
              height: 0,
              heightReference: Cesium.HeightReference.CLAMP_TO_GROUND,
            }
          });
        } else if (selectedEntityType === "Marine Route") {
          const ent = [...GLOBAL_TRADE_ROUTES, ...NAVAL_PATROL_ROUTES].find(r => r.id === selectedEntityId);
          if (ent) {
            const flatRoute: number[] = [];
            ent.coordinates.forEach(([lon, lat]) => {
              flatRoute.push(lon, lat, 0);
            });
            viewer.entities.add({
              id: "selected-aircraft-path",
              polyline: {
                positions: Cesium.Cartesian3.fromDegreesArrayHeights(flatRoute),
                width: 4.0,
                material: highlightColor,
                clampToGround: true,
              }
            });
          }
        }
      }
    }

    return () => clearSelectedGraphics();
  }, [selectedEntityId, selectedEntityType, satellites, aircraft, airports, military, nuclear, earthquakes, conflicts, ships, refineries, aircraftRoute]);

  // Handle smooth flyTo trigger
  const triggerCameraFlight = () => {
    const viewer = viewerRef.current;
    if (!viewer || viewer.isDestroyed() || !selectedEntityId || !selectedEntityType) return;

    let targetPos: Cesium.Cartesian3 | null = null;

    if (selectedEntityType === "Satellite") {
      const activeSat = satellites.find(s => s.id === selectedEntityId);
      if (activeSat) {
        targetPos = Cesium.Cartesian3.fromDegrees(
          activeSat.lon,
          activeSat.lat,
          activeSat.alt * 1000.0 + 1500000.0
        );
      }
    } else if (selectedEntityType === "Aircraft") {
      const activeAir = aircraft.find(a => a.icao24 === selectedEntityId);
      if (activeAir) {
        targetPos = Cesium.Cartesian3.fromDegrees(
          activeAir.lon,
          activeAir.lat,
          activeAir.alt + 80000.0 // Fly slightly above flight
        );
      }
    } else {
      // Static objects
      let coords: [number, number] | null = null;
      if (selectedEntityType === "Airport") {
        const ent = airports.find(ap => ap.id === selectedEntityId);
        if (ent) coords = [ent.lon, ent.lat];
      } else if (selectedEntityType === "Military Installation") {
        const ent = military.find(m => m.id === selectedEntityId);
        if (ent) coords = [ent.lon, ent.lat];
      } else if (selectedEntityType === "Nuclear Facility") {
        const ent = nuclear.find(n => n.id === selectedEntityId);
        if (ent) coords = [ent.lon, ent.lat];
      } else if (selectedEntityType === "Earthquake") {
        const ent = earthquakes.find(e => e.id === selectedEntityId);
        if (ent) coords = [ent.lon, ent.lat];
      } else if (selectedEntityType === "Conflict Zone") {
        const ent = conflicts.find(c => c.id === selectedEntityId);
        if (ent) coords = [ent.lon, ent.lat];
      } else if (selectedEntityType === "CountryIntelligence") {
        const centroid = CountryCentroids.find((c: any) => c.code === selectedEntityId || c.name === selectedEntityId);
        if (centroid) coords = [centroid.lon, centroid.lat];
      } else if (selectedEntityType === "Cargo Ship" || selectedEntityType === "Naval Vessel") {
        const ent = ships.find(s => s.id === selectedEntityId);
        if (ent) coords = [ent.lon, ent.lat];
      } else if (selectedEntityType === "Oil Refinery") {
        const ent = refineries.find(r => r.id === selectedEntityId);
        if (ent) coords = [ent.lon, ent.lat];
      } else if (selectedEntityType === "Marine Route") {
        const ent = [...GLOBAL_TRADE_ROUTES, ...NAVAL_PATROL_ROUTES].find(r => r.id === selectedEntityId);
        if (ent && ent.coordinates.length > 0) {
          const midIndex = Math.floor(ent.coordinates.length / 2);
          coords = ent.coordinates[midIndex];
        }
      }

      if (coords) {
        targetPos = Cesium.Cartesian3.fromDegrees(coords[0], coords[1], 180000.0); // 180km altitude flyTo
      }
    }

    if (targetPos) {
      viewer.camera.flyTo({
        destination: targetPos,
        duration: 1.8,
        easingFunction: Cesium.EasingFunction.QUADRATIC_IN_OUT,
      });
    }
  };

  // FlyTo on trigger
  React.useEffect(() => {
    if (flyToTrigger > 0) {
      triggerCameraFlight();
    }
  }, [flyToTrigger]);

  // custom cameraTarget flyTo (searche centroids/countries)
  React.useEffect(() => {
    const viewer = viewerRef.current;
    if (!viewer || !cameraTarget) return;

    viewer.camera.flyTo({
      destination: Cesium.Cartesian3.fromDegrees(
        cameraTarget.lon,
        cameraTarget.lat,
        cameraTarget.height
      ),
      duration: 2.0,
      easingFunction: Cesium.EasingFunction.QUADRATIC_IN_OUT,
    });
  }, [cameraTarget]);

  // Render drawings on Cesium globe
  React.useEffect(() => {
    const ds = drawingsDataSourceRef.current;
    if (!ds) return;
    ds.entities.removeAll();

    if (!drawings || drawings.length === 0) return;

    for (const d of drawings) {
      const color = Cesium.Color.fromCssColorString(d.color || "#ef4444");

      if (d.type === "pencil" || d.type === "line" || d.type === "polyline") {
        const positions = d.positions.map(p => Cesium.Cartesian3.fromDegrees(p.lon, p.lat, p.alt || 0));
        ds.entities.add({
          id: `drawing-${d.id}`,
          polyline: {
            positions,
            width: d.strokeWidth || 3,
            material: color,
            clampToGround: true,
          },
        });
      } else if (d.type === "rectangle" && d.positions.length >= 2) {
        const lats = d.positions.map(p => p.lat);
        const lons = d.positions.map(p => p.lon);
        const south = Math.min(...lats);
        const north = Math.max(...lats);
        const west = Math.min(...lons);
        const east = Math.max(...lons);

        ds.entities.add({
          id: `drawing-${d.id}`,
          rectangle: {
            coordinates: Cesium.Rectangle.fromDegrees(west, south, east, north),
            material: color.withAlpha(d.fillOpacity || 0.25),
            outline: true,
            outlineColor: color,
            outlineWidth: d.strokeWidth || 2,
            heightReference: Cesium.HeightReference.CLAMP_TO_GROUND,
          },
        });
      } else if (d.type === "polygon" && d.positions.length >= 3) {
        const positions = d.positions.map(p => Cesium.Cartesian3.fromDegrees(p.lon, p.lat));
        ds.entities.add({
          id: `drawing-${d.id}`,
          polygon: {
            hierarchy: new Cesium.PolygonHierarchy(positions),
            material: color.withAlpha(d.fillOpacity || 0.25),
            outline: true,
            outlineColor: color,
            outlineWidth: d.strokeWidth || 2,
            heightReference: Cesium.HeightReference.CLAMP_TO_GROUND,
          },
        });
      } else if (d.type === "circle" && d.center && d.radiusMeters) {
        ds.entities.add({
          id: `drawing-${d.id}`,
          position: Cesium.Cartesian3.fromDegrees(d.center.lon, d.center.lat),
          ellipse: {
            semiMajorAxis: d.radiusMeters,
            semiMinorAxis: d.radiusMeters,
            material: color.withAlpha(d.fillOpacity || 0.25),
            outline: true,
            outlineColor: color,
            outlineWidth: d.strokeWidth || 2,
            heightReference: Cesium.HeightReference.CLAMP_TO_GROUND,
          },
        });
      }
    }
  }, [drawings]);

  // Render tactical markers on Cesium globe
  React.useEffect(() => {
    const ds = tacticalMarkersDataSourceRef.current;
    if (!ds) return;
    ds.entities.removeAll();

    if (!tacticalMarkers || tacticalMarkers.length === 0) return;

    for (const m of tacticalMarkers) {
      const svgUrl = tacticalMarkersService.generateSvgDataUrl(m.symbolType, m.color || "#ef4444");
      ds.entities.add({
        id: `marker-${m.id}`,
        position: Cesium.Cartesian3.fromDegrees(m.lon, m.lat, m.alt || 0),
        billboard: {
          image: svgUrl,
          scale: m.scale || 0.9,
          verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
          heightReference: Cesium.HeightReference.CLAMP_TO_GROUND,
        },
        label: {
          text: m.name || m.symbolType.toUpperCase(),
          font: "bold 11px monospace",
          fillColor: Cesium.Color.WHITE,
          outlineColor: Cesium.Color.BLACK,
          outlineWidth: 3,
          style: Cesium.LabelStyle.FILL_AND_OUTLINE,
          pixelOffset: new Cesium.Cartesian2(0, 6),
          verticalOrigin: Cesium.VerticalOrigin.TOP,
          heightReference: Cesium.HeightReference.CLAMP_TO_GROUND,
        },
      });
    }
  }, [tacticalMarkers]);

  const handleZoomIn = () => {
    const viewer = viewerRef.current;
    if (!viewer || viewer.isDestroyed()) return;
    viewer.camera.zoomIn(viewer.camera.positionCartographic.height * 0.3);
  };

  const handleZoomOut = () => {
    const viewer = viewerRef.current;
    if (!viewer || viewer.isDestroyed()) return;
    viewer.camera.zoomOut(viewer.camera.positionCartographic.height * 0.3);
  };

  return (
    <div className="w-full h-full relative select-none">
      {/* 3D Container with Direct Drag and Drop for Tactical Symbols */}
      <div
        ref={containerRef}
        className="w-full h-full bg-background-primary"
        onDragOver={(e) => {
          e.preventDefault();
          e.dataTransfer.dropEffect = "copy";
        }}
        onDrop={(e) => {
          e.preventDefault();
          const viewer = viewerRef.current;
          if (!containerRef.current || !viewer || viewer.isDestroyed()) return;
          const symbolType = e.dataTransfer.getData("symbolType") as TacticalSymbolType;
          if (!symbolType) return;
          const rect = containerRef.current.getBoundingClientRect();
          const windowPos = new Cesium.Cartesian2(e.clientX - rect.left, e.clientY - rect.top);
          const ray = viewer.camera.getPickRay(windowPos);
          let cartesian = ray ? viewer.scene.globe.pick(ray, viewer.scene) : undefined;
          if (!cartesian) {
            cartesian = viewer.camera.pickEllipsoid(windowPos, viewer.scene.globe.ellipsoid) || undefined;
          }
          if (cartesian) {
            const carto = Cesium.Cartographic.fromCartesian(cartesian);
            const newMarker: TacticalMarker = {
              id: `marker-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
              symbolType,
              name: symbolType.toUpperCase(),
              lat: Cesium.Math.toDegrees(carto.latitude),
              lon: Cesium.Math.toDegrees(carto.longitude),
              color: selectedMarkerColor || "#ef4444",
              createdAt: Date.now(),
            };
            onAddMarker?.(newMarker);
          }
        }}
      />

      {/* Zoom Controls (Bottom Right) */}
      <div className="absolute bottom-10 right-4 z-40 flex flex-col gap-1 bg-black border border-white/10 p-1 rounded shadow-xl overflow-hidden">
        {/* HUD corner lines */}
        <div className="absolute top-0.5 left-0.5 w-1.5 h-1.5 border-t border-l border-white/30 pointer-events-none" />
        <div className="absolute top-0.5 right-0.5 w-1.5 h-1.5 border-t border-r border-white/30 pointer-events-none" />
        <div className="absolute bottom-0.5 left-0.5 w-1.5 h-1.5 border-b border-l border-white/30 pointer-events-none" />
        <div className="absolute bottom-0.5 right-0.5 w-1.5 h-1.5 border-b border-r border-white/30 pointer-events-none" />

        <button
          onClick={handleZoomIn}
          className="w-7 h-7 bg-[#0d0d0f]/80 border border-white/5 text-white hover:bg-white/10 hover:text-accent flex items-center justify-center text-xs font-bold font-mono transition-colors cursor-pointer"
          title="Zoom In"
        >
          ＋
        </button>
        <button
          onClick={handleZoomOut}
          className="w-7 h-7 bg-[#0d0d0f]/80 border border-white/5 text-white hover:bg-white/10 hover:text-accent flex items-center justify-center text-xs font-bold font-mono transition-colors cursor-pointer"
          title="Zoom Out"
        >
          －
        </button>
      </div>

      {/* Dynamic Scale (Floating Bottom-Left above legend) */}
      <div className="absolute bottom-28 left-4 z-40 flex items-center gap-6 p-2 pointer-events-none select-none">
        <div className="flex flex-col gap-1 font-mono text-[9px] text-white/50">
          <span>{scaleLabel}</span>
          <div className="h-1 border-b border-l border-r border-white/50" style={{ width: `${scaleWidth}px` }} />
        </div>
      </div>

      {/* HTML Hover Tooltip Overlay */}
      {tooltip.visible && (
        <div
          className="absolute z-50 pointer-events-none p-2.5 rounded-sm bg-background-cards border border-border shadow-lg text-[10px] text-text-primary select-none flex flex-col font-sans transition-all duration-75"
          style={{
            left: `${tooltip.x + 12}px`,
            top: `${tooltip.y}px`
          }}
        >
          <span className="font-semibold text-accent leading-normal">{tooltip.title}</span>
          <span className="text-text-secondary font-mono mt-0.5">{tooltip.sub}</span>
        </div>
      )}
    </div>
  );
};

// Helper for sizes
function getBasePixelSize(type: string): number {
  switch (type) {
    case "Satellite": return 4.0;
    case "Aircraft": return 4.5;
    case "Airport": return 5.0;
    case "Military Installation": return 5.0;
    case "Nuclear Facility": return 5.0;
    case "Earthquake": return 6.0;
    case "Conflict Zone": return 6.0;
    case "Cctv": return 5.0;
    case "Cargo Ship": return 5.0;
    case "Naval Vessel": return 5.0;
    case "Oil Refinery": return 5.0;
    case "Marine Route": return 1.5;
    default: return 4.0;
  }
}

function getIconSize(type: string): number {
  switch (type) {
    case "Satellite": return 16;
    case "Aircraft": return 18;
    case "Airport": return 16;
    case "Military Installation": return 18;
    case "Nuclear Facility": return 16;
    case "Earthquake": return 16;
    case "Conflict Zone": return 16;
    case "Cctv": return 16;
    case "Cargo Ship": return 18;
    case "Naval Vessel": return 18;
    case "Oil Refinery": return 16;
    default: return 16;
  }
}

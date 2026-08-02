export type TacticalSymbolType =
  | "pin"
  | "flag"
  | "star"
  | "checkpoint"
  | "observation"
  | "camera"
  | "airport"
  | "hospital"
  | "school"
  | "factory"
  | "warehouse"
  | "powerplant"
  | "port"
  | "fuel"
  | "warning"
  | "police"
  | "firestation"
  | "home"
  | "office"
  | "custom";

export interface TacticalMarker {
  id: string;
  symbolType: TacticalSymbolType;
  name: string;
  lat: number;
  lon: number;
  alt?: number;
  color: string;
  scale?: number;
  createdAt: number;
}

export interface SymbolDefinition {
  type: TacticalSymbolType;
  label: string;
  defaultColor: string;
  svgPath: string;
}

export const TACTICAL_SYMBOLS: Record<TacticalSymbolType, SymbolDefinition> = {
  pin: {
    type: "pin",
    label: "Pin",
    defaultColor: "#ef4444",
    svgPath: "M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 110-5 2.5 2.5 0 010 5z",
  },
  flag: {
    type: "flag",
    label: "Flag",
    defaultColor: "#3b82f6",
    svgPath: "M14.4 6L14 4H5v17h2v-7h5.6l.4 2h7V6h-5.6z",
  },
  star: {
    type: "star",
    label: "Star",
    defaultColor: "#eab308",
    svgPath: "M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z",
  },
  checkpoint: {
    type: "checkpoint",
    label: "Checkpoint",
    defaultColor: "#10b981",
    svgPath: "M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5",
  },
  observation: {
    type: "observation",
    label: "Observation",
    defaultColor: "#06b6d4",
    svgPath: "M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zm0 12.5a5 5 0 110-10 5 5 0 010 10zm0-8a3 3 0 100 6 3 3 0 000-6z",
  },
  camera: {
    type: "camera",
    label: "Camera",
    defaultColor: "#8b5cf6",
    svgPath: "M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z",
  },
  airport: {
    type: "airport",
    label: "Airport",
    defaultColor: "#38bdf8",
    svgPath: "M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z",
  },
  hospital: {
    type: "hospital",
    label: "Hospital",
    defaultColor: "#f43f5e",
    svgPath: "M19 3H5c-1.1 0-1.99.9-1.99 2L3 19c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-2 10h-4v4h-2v-4H7v-2h4V7h2v4h4v2z",
  },
  school: {
    type: "school",
    label: "School",
    defaultColor: "#f97316",
    svgPath: "M5 13.18v4L12 21l7-3.82v-4L12 17l-7-3.82zM12 3L1 9l11 6 9-4.91V17h2V9L12 3z",
  },
  factory: {
    type: "factory",
    label: "Factory",
    defaultColor: "#64748b",
    svgPath: "M22 22H2V10l7 3V10l7 3V2l6 4v16z",
  },
  warehouse: {
    type: "warehouse",
    label: "Warehouse",
    defaultColor: "#a855f7",
    svgPath: "M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 14H4V8h16v10zM6 10h4v6H6z",
  },
  powerplant: {
    type: "powerplant",
    label: "Power Plant",
    defaultColor: "#facc15",
    svgPath: "M7 2v11h3v9l7-12h-4l4-8z",
  },
  port: {
    type: "port",
    label: "Port",
    defaultColor: "#0284c7",
    svgPath: "M12 2a3 3 0 00-3 3v2.17A5 5 0 004 12v1h2v-1a3 3 0 016 0v1h2v-1a3 3 0 013-3V7.17A3 3 0 0012 2zm0 2a1 1 0 011 1v2h-2V5a1 1 0 011-1zm-7 13h14l-2 3H7l-2-3z",
  },
  fuel: {
    type: "fuel",
    label: "Fuel",
    defaultColor: "#ec4899",
    svgPath: "M19.77 7.23l.01-.01-3.72-3.72L15 4.56l2.11 2.11c-.94.36-1.61 1.26-1.61 2.33 0 1.38 1.12 2.5 2.5 2.5.36 0 .69-.08 1-.21v7.21c0 .55-.45 1-1 1s-1-.45-1-1V14c0-1.1-.9-2-2-2h-1V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h6c1.1 0 2-.9 2-2v-5h1v5.5c0 1.38 1.12 2.5 2.5 2.5s2.5-1.12 2.5-2.5V9.5c0-.9-.48-1.68-1.23-2.27zM11 10H5V6h6v4z",
  },
  warning: {
    type: "warning",
    label: "Warning",
    defaultColor: "#ef4444",
    svgPath: "M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z",
  },
  police: {
    type: "police",
    label: "Police",
    defaultColor: "#2563eb",
    svgPath: "M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm0 10.99h7c-.53 4.12-3.28 7.79-7 8.94V12H5V6.3l7-3.11v8.8z",
  },
  firestation: {
    type: "firestation",
    label: "Fire Station",
    defaultColor: "#dc2626",
    svgPath: "M19.48 12.35c-1.57-4.08-7.16-7.46-5.81-11.83-4.87 2.19-6.84 7.6-3.8 11.45-3.32-.47-5.06-2.52-4.55-5.59-2.73 3.65-2.09 9.38 1.48 12.44 3.73 3.2 9.27 2.51 12.16-1.52 2.17-3.03 1.95-6.73.52-4.95z",
  },
  home: {
    type: "home",
    label: "Home",
    defaultColor: "#10b981",
    svgPath: "M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z",
  },
  office: {
    type: "office",
    label: "Office",
    defaultColor: "#6366f1",
    svgPath: "M12 7V3H2v18h20V7H12zM6 19H4v-2h2v2zm0-4H4v-2h2v2zm0-4H4V9h2v2zm0-4H4V5h2v2zm4 12H8v-2h2v2zm0-4H8v-2h2v2zm0-4H8V9h2v2zm0-4H8V5h2v2zm10 12h-8v-2h2v-2h-2v-2h8v6zm0-8h-2V9h2v2z",
  },
  custom: {
    type: "custom",
    label: "Custom Label",
    defaultColor: "#ffffff",
    svgPath: "M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z",
  },
};

const STORAGE_KEY = "atlas_tactical_markers_v1";

export const tacticalMarkersService = {
  loadMarkers(): TacticalMarker[] {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (!data) return [];
      return JSON.parse(data);
    } catch (e) {
      console.error("Failed to load markers", e);
      return [];
    }
  },

  saveMarkers(markers: TacticalMarker[]): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(markers));
    } catch (e) {
      console.error("Failed to save markers", e);
    }
  },

  /**
   * Generates a Data URI SVG string for Cesium Billboard.
   */
  generateSvgDataUrl(symbolType: TacticalSymbolType, color: string): string {
    const sym = TACTICAL_SYMBOLS[symbolType] || TACTICAL_SYMBOLS.pin;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40">
      <circle cx="20" cy="20" r="18" fill="#000000" fill-opacity="0.75" stroke="${color}" stroke-width="2"/>
      <g transform="translate(8, 8) scale(1)">
        <path fill="${color}" d="${sym.svgPath}"/>
      </g>
    </svg>`;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  },
};

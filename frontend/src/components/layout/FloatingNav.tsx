import React from "react";
import { FiGlobe, FiSearch, FiSliders, FiClock } from "react-icons/fi";

interface FloatingNavProps {
  onOpenSearch: () => void;
  mapStyle: string;
  setMapStyle: (style: string) => void;
  // Map settings toggles
  showBorders: boolean;
  setShowBorders: (v: boolean) => void;
  showGrid: boolean;
  setShowGrid: (v: boolean) => void;
  showTerrain: boolean;
  setShowTerrain: (v: boolean) => void;
  showAtmosphere: boolean;
  setShowAtmosphere: (v: boolean) => void;
  showLighting: boolean;
  setShowLighting: (v: boolean) => void;
  showClouds: boolean;
  setShowClouds: (v: boolean) => void;
  isRefreshing: boolean;
}

export const FloatingNav: React.FC<FloatingNavProps> = ({
  onOpenSearch,
  mapStyle,
  setMapStyle,
  showBorders,
  setShowBorders,
  showGrid,
  setShowGrid,
  showTerrain,
  setShowTerrain,
  showAtmosphere,
  setShowAtmosphere,
  showLighting,
  setShowLighting,
  showClouds,
  setShowClouds,
  isRefreshing,
}) => {
  const [showSettings, setShowSettings] = React.useState(false);
  const [utcTime, setUtcTime] = React.useState("");

  // Running UTC Clock
  React.useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setUtcTime(now.toISOString().substring(11, 19) + " UTC");
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const mapStyles = [
    { id: "satellite", name: "Satellite Imagery" },
    { id: "dark", name: "Dark Minimal Map" },
    { id: "osm", name: "Political / Street Map" },
  ];

  return (
    <header className="fixed top-4 left-1/2 -translate-x-1/2 z-50 flex items-center justify-between w-[95%] max-w-[1250px] h-12 px-4 rounded-default bg-background-header border border-border shadow-lg select-none">
      {/* Logo & Platform Name */}
      <div className="flex items-center gap-2">
        <FiGlobe className="w-4 h-4 text-accent animate-pulse" />
        <span className="text-sm font-bold tracking-[0.1em] text-text-primary">
          ATLAS
        </span>
        <span className="text-[9px] uppercase font-bold text-accent bg-accent/10 px-1.5 py-0.5 rounded-sm font-mono">
          Unified Workspace
        </span>
      </div>

      {/* Global Search Bar Trigger */}
      <div className="flex-1 max-w-[400px] mx-4">
        <button
          onClick={onOpenSearch}
          className="flex items-center justify-between gap-3 w-full h-8 px-3 text-left text-xs text-text-secondary bg-[#09090B] border border-border rounded-default hover:bg-hover hover:border-border/60 transition-custom focus-ring"
        >
          <div className="flex items-center gap-2">
            <FiSearch className="w-3.5 h-3.5 text-text-muted" />
            <span className="text-text-muted">Search coordinates, layers, locations...</span>
          </div>
          <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[9px] font-mono text-text-muted border border-border rounded-sm bg-background-secondary">
            Ctrl+K
          </kbd>
        </button>
      </div>

      {/* UTC Clock, Refresh and Settings */}
      <div className="flex items-center gap-4 relative">
        {/* UTC Clock */}
        <div className="flex items-center gap-1.5 text-xs font-mono text-text-secondary bg-[#09090B]/60 px-2.5 py-1 rounded-sm border border-border/40">
          <FiClock className="w-3.5 h-3.5 text-accent" />
          <span>{utcTime}</span>
        </div>

        {/* Refresh Indicator */}
        <div className="flex items-center gap-1.5 text-[10px] text-text-secondary select-none">
          <span className="relative flex h-2.5 w-2.5">
            <span className={`absolute inline-flex h-full w-full rounded-full bg-success opacity-75 ${isRefreshing ? "animate-ping" : ""}`}></span>
            <span className={`relative inline-flex rounded-full h-2.5 w-2.5 bg-success`}></span>
          </span>
          <span className="font-mono text-text-muted text-[9px]">
            {isRefreshing ? "SYNCING..." : "LIVE FEED"}
          </span>
        </div>

        {/* Settings toggle */}
        <button
          onClick={() => setShowSettings(!showSettings)}
          className={`flex items-center justify-center w-8 h-8 rounded-default border border-border transition-custom focus-ring ${
            showSettings ? "bg-accent/15 text-accent border-accent/20" : "bg-[#09090B] text-text-secondary hover:bg-hover hover:text-text-primary"
          }`}
          title="Map & Visual Settings"
        >
          <FiSliders className="w-4 h-4" />
        </button>

        {/* Settings Dropdown */}
        {showSettings && (
          <>
            <div 
              className="fixed inset-0 z-40" 
              onClick={() => setShowSettings(false)}
            />
            <div className="absolute right-0 top-10 z-50 w-60 p-4 rounded-default bg-background-cards border border-border shadow-xl space-y-4">
              {/* Base Map Style selection */}
              <div>
                <h4 className="text-[10px] font-bold text-text-muted uppercase tracking-wider mb-2">
                  Map Imagery
                </h4>
                <div className="flex flex-col gap-1">
                  {mapStyles.map((style) => (
                    <button
                      key={style.id}
                      onClick={() => {
                        setMapStyle(style.id);
                        setShowSettings(false);
                      }}
                      className={`w-full text-left px-2 py-1.5 text-xs rounded-sm transition-custom ${
                        mapStyle === style.id
                          ? "bg-accent/10 text-accent font-semibold"
                          : "text-text-secondary hover:bg-hover hover:text-text-primary"
                      }`}
                    >
                      {style.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Toggles for visual globe properties */}
              <div className="pt-3 border-t border-border/50">
                <h4 className="text-[10px] font-bold text-text-muted uppercase tracking-wider mb-2">
                  Visual Overlays
                </h4>
                <div className="flex flex-col gap-2">
                  <label className="flex items-center justify-between text-xs text-text-secondary hover:text-text-primary cursor-pointer select-none">
                    <span>Political Borders</span>
                    <input
                      type="checkbox"
                      checked={showBorders}
                      onChange={(e) => setShowBorders(e.target.checked)}
                      className="w-3.5 h-3.5 accent-accent"
                    />
                  </label>
                  <label className="flex items-center justify-between text-xs text-text-secondary hover:text-text-primary cursor-pointer select-none">
                    <span>3D Terrain</span>
                    <input
                      type="checkbox"
                      checked={showTerrain}
                      onChange={(e) => setShowTerrain(e.target.checked)}
                      className="w-3.5 h-3.5 accent-accent"
                    />
                  </label>
                  <label className="flex items-center justify-between text-xs text-text-secondary hover:text-text-primary cursor-pointer select-none">
                    <span>Lat/Lon Grid Overlay</span>
                    <input
                      type="checkbox"
                      checked={showGrid}
                      onChange={(e) => setShowGrid(e.target.checked)}
                      className="w-3.5 h-3.5 accent-accent"
                    />
                  </label>
                  <label className="flex items-center justify-between text-xs text-text-secondary hover:text-text-primary cursor-pointer select-none">
                    <span>Atmospheric Fog</span>
                    <input
                      type="checkbox"
                      checked={showAtmosphere}
                      onChange={(e) => setShowAtmosphere(e.target.checked)}
                      className="w-3.5 h-3.5 accent-accent"
                    />
                  </label>
                  <label className="flex items-center justify-between text-xs text-text-secondary hover:text-text-primary cursor-pointer select-none">
                    <span>Day/Night Solar Cycle</span>
                    <input
                      type="checkbox"
                      checked={showLighting}
                      onChange={(e) => setShowLighting(e.target.checked)}
                      className="w-3.5 h-3.5 accent-accent"
                    />
                  </label>
                  <label className="flex items-center justify-between text-xs text-text-secondary hover:text-text-primary cursor-pointer select-none">
                    <span>Live Clouds Overlay</span>
                    <input
                      type="checkbox"
                      checked={showClouds}
                      onChange={(e) => setShowClouds(e.target.checked)}
                      className="w-3.5 h-3.5 accent-accent"
                    />
                  </label>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </header>
  );
};

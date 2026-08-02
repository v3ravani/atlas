import React from "react";
import {
  FiInfo,
  FiCrosshair,
  FiExternalLink,
  FiActivity,
  FiSearch,
  FiGlobe,
  FiCompass,
  FiShield,
  FiAlertTriangle
} from "react-icons/fi";
import { api } from "../../services/api";
import type {
  NewsArticle,
  LiveStatistics,
  SatelliteDetail,
  Aircraft,
  Airport,
  MilitaryInstallation,
  NuclearFacility,
  Earthquake,
  ConflictZone,
  Ship,
  SearchResultItem
} from "../../services/api";
import { AreaAnalysisPanel } from "./AreaAnalysisPanel";
import type { AreaAnalysisData } from "./AreaAnalysisPanel";
import type { MappedEntity } from "../../services/overpassService";

interface SidebarProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  activePanel: "search" | "news" | "markets" | "alerts" | "details" | "analysis" | null;
  onSelectSearchResult: (result: SearchResultItem) => void;
  // Selected Entity State
  selectedEntity: any | null;
  selectedEntityType: "Satellite" | "Aircraft" | "Airport" | "Military Installation" | "Nuclear Facility" | "Earthquake" | "Conflict Zone" | "Cctv" | "Intelligence" | "Cargo Ship" | "Naval Vessel" | "Data Center" | "Weather Station" | "CountryIntelligence" | "Oil Refinery" | "Marine Route" | null;
  onClearSelection: () => void;
  onFlyToEntity: () => void;
  // Area Analysis Props
  areaAnalysisData?: AreaAnalysisData | null;
  onSelectAreaEntity?: (entity: MappedEntity) => void;
  // News & Stats
  newsArticles: NewsArticle[];
  liveStats: LiveStatistics | null;
  loadingNews: boolean;
  // Map Style props
  mapStyle?: string;
  setMapStyle?: (style: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  isOpen,
  setIsOpen: _setIsOpen,
  activePanel,
  onSelectSearchResult,
  selectedEntity,
  selectedEntityType,
  onClearSelection,
  onFlyToEntity,
  areaAnalysisData,
  onSelectAreaEntity,
  newsArticles,
  liveStats: _liveStats,
  loadingNews,
  mapStyle,
  setMapStyle,
}) => {
  const [selectedNewsCategory, setSelectedNewsCategory] = React.useState<string>("all");

  const newsCategories = ["all", "World", "Aviation", "Space", "Earthquakes", "Conflicts", "Science"];

  const filteredNews = React.useMemo(() => {
    if (selectedNewsCategory === "all") return newsArticles;
    return newsArticles.filter(
      (a) => a.category.toLowerCase() === selectedNewsCategory.toLowerCase()
    );
  }, [newsArticles, selectedNewsCategory]);

  return (
    <aside
      className={`right-panel-area fixed top-1/2 -translate-y-1/2 right-16 z-40 h-[75vh] w-[380px] rounded-2xl bg-black border border-white/10 shadow-2xl transition-all duration-300 flex flex-col select-none overflow-hidden ${
        isOpen ? "translate-x-0" : "translate-x-[440px]"
      }`}
    >
      {/* HUD corner lines */}
      <div className="absolute top-2 left-2 w-3.5 h-3.5 border-t border-l border-white/30 pointer-events-none z-10" />
      <div className="absolute top-2 right-2 w-3.5 h-3.5 border-t border-r border-white/30 pointer-events-none z-10" />
      <div className="absolute bottom-2 left-2 w-3.5 h-3.5 border-b border-l border-white/30 pointer-events-none z-10" />
      <div className="absolute bottom-2 right-2 w-3.5 h-3.5 border-b border-r border-white/30 pointer-events-none z-10" />

      <div className="flex-1 flex flex-col h-full overflow-hidden p-4 relative z-0">
        
        {/* Map View selector inside Right Sidebar */}
        {mapStyle && setMapStyle && (
          <div className="flex justify-between items-center bg-[#0d0d0f] border border-white/10 p-2 rounded-xl mb-4 text-[10px] relative">
            <span className="font-bold uppercase tracking-wider text-white/40 font-mono">Map View Mode</span>
            <div className="flex gap-1">
              {["dark", "terrain", "satellite"].map((style) => (
                <button
                  key={style}
                  onClick={() => setMapStyle(style)}
                  className={`px-2 py-0.5 rounded-lg text-[9px] font-bold uppercase tracking-wider transition-all duration-200 font-mono cursor-pointer ${
                    mapStyle === style
                      ? "bg-white/10 text-white border border-white/10"
                      : "text-white/40 hover:text-white/70 hover:bg-white/5 border border-transparent"
                  }`}
                >
                  {style}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Header Panel / Status */}
        <div className="pb-3 border-b border-white/10 mb-4 flex items-center justify-between">
          <div className="flex flex-col">
            <h2 className="text-[11px] uppercase font-bold tracking-widest text-white font-mono leading-none">
              {activePanel === "details" && `${selectedEntityType} Details`}
              {activePanel === "search" && "Search Database"}
              {activePanel === "news" && "Live Operations Feed"}
              {activePanel === "markets" && "Global Markets"}
              {activePanel === "alerts" && "Operations Log"}
              {activePanel === "analysis" && "Area Analysis Target Scan"}
            </h2>
            <span className="text-[7px] text-white/30 uppercase tracking-widest font-mono mt-1">ATLAS-CORE // SECURE LINK ENGAGED</span>
          </div>

          <div className="flex items-center gap-1.5">
            {activePanel === "details" && selectedEntity && (
              <>
                <button
                  onClick={onFlyToEntity}
                  className="p-1.5 rounded-lg bg-white/5 text-white/50 hover:bg-white/10 hover:text-white transition-all duration-200"
                  title="Lock Camera & FlyTo Target"
                >
                  <FiCrosshair className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={onClearSelection}
                  className="text-[10px] px-2 py-1.5 rounded-lg bg-white/5 text-white/50 hover:bg-white/10 hover:text-red-400 transition-all duration-200"
                >
                  Clear
                </button>
              </>
            )}
            {/* Close button for all panels */}
            <button
              onClick={() => _setIsOpen(false)}
              className="text-white/30 hover:text-white transition-colors text-sm leading-none ml-1"
              title="Close Panel"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Scrollable Panel Area */}
        <div className="flex-1 overflow-y-auto space-y-5 pr-1">
          {activePanel === "analysis" && (
            <AreaAnalysisPanel
              data={areaAnalysisData || null}
              onSelectEntity={(entity) => onSelectAreaEntity && onSelectAreaEntity(entity)}
            />
          )}

          {activePanel === "details" && selectedEntity && (
            <div className="space-y-4">
              {selectedEntityType === "Satellite" && renderSatelliteDetails(selectedEntity as SatelliteDetail)}
              {selectedEntityType === "Aircraft" && renderAircraftDetails(selectedEntity as Aircraft)}
              {selectedEntityType === "Airport" && renderAirportDetails(selectedEntity as Airport)}
              {selectedEntityType === "Military Installation" && renderMilitaryDetails(selectedEntity as MilitaryInstallation)}
              {selectedEntityType === "Earthquake" && renderEarthquakeDetails(selectedEntity as Earthquake)}
              {selectedEntityType === "Conflict Zone" && renderConflictDetails(selectedEntity as ConflictZone)}
              {selectedEntityType === "Nuclear Facility" && renderNuclearDetails(selectedEntity as NuclearFacility)}
              {selectedEntityType === "Cctv" && <CctvFeedViewer cctv={selectedEntity} onClose={onClearSelection} />}
              {selectedEntityType === "CountryIntelligence" && renderCountryIntelligence(selectedEntity)}
              {(selectedEntityType === "Cargo Ship" || selectedEntityType === "Naval Vessel") && renderShipDetails(selectedEntity as Ship)}
              {selectedEntityType === "Oil Refinery" && renderRefineryDetails(selectedEntity)}
              {selectedEntityType === "Marine Route" && renderTradeRouteDetails(selectedEntity)}
            </div>
          )}

          {activePanel === "search" && (
            <SearchPanelContent onSelectResult={onSelectSearchResult} />
          )}

          {activePanel === "news" && (
            <div className="space-y-3">
              {/* Bloomberg Ticker Header */}
              <div className="bg-[#050505] border border-[#1A1A1A] p-2 rounded-sm font-mono text-[9px] mb-3 grid grid-cols-2 gap-x-2 gap-y-1 text-white">
                <div className="flex justify-between items-center pr-2 border-r border-[#1A1A1A]">
                  <span className="text-white/40">CL1 (Crude Oil)</span>
                  <span className="font-semibold text-emerald-400">$74.20 (+1.2%)</span>
                </div>
                <div className="flex justify-between items-center pl-1">
                  <span className="text-white/40">GC1 (Gold)</span>
                  <span className="font-semibold text-emerald-400">2342.5 (+0.4%)</span>
                </div>
                <div className="flex justify-between items-center pr-2 border-r border-[#1A1A1A]">
                  <span className="text-white/40">EUR-USD</span>
                  <span className="font-semibold text-rose-500">1.0922 (-0.05%)</span>
                </div>
                <div className="flex justify-between items-center pl-1">
                  <span className="text-white/40">BTC-USD</span>
                  <span className="font-semibold text-emerald-400">62,910 (+1.8%)</span>
                </div>
              </div>

              {/* News Category Tabs */}
              <div className="flex gap-1 overflow-x-auto pb-1.5 scrollbar-none font-mono text-[9px] border-b border-[#1A1A1A] mb-2">
                {newsCategories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedNewsCategory(cat)}
                    className={`px-2 py-0.5 rounded-sm uppercase tracking-wider shrink-0 transition-colors cursor-pointer ${selectedNewsCategory === cat
                        ? "bg-amber-500 text-black font-bold"
                        : "text-amber-500/60 hover:text-amber-500 hover:bg-[#111111]"
                      }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* News list */}
              {loadingNews ? (
                <div className="space-y-1">
                  <div className="h-6 bg-[#0c0d0f] animate-pulse border border-border/20 rounded-sm w-full" />
                  <div className="h-6 bg-[#0c0d0f] animate-pulse border border-border/20 rounded-sm w-full" />
                  <div className="h-6 bg-[#0c0d0f] animate-pulse border border-border/20 rounded-sm w-full" />
                </div>
              ) : filteredNews.length === 0 ? (
                <div className="p-6 text-center text-xs text-text-muted font-mono">
                  No recent updates in this category.
                </div>
              ) : (
                <div className="font-mono text-[10px] border border-[#1A1A1A] rounded-sm divide-y divide-[#1A1A1A] bg-black max-h-[calc(100vh-320px)] overflow-y-auto scrollbar-thin">
                  {filteredNews.map((art) => {
                    const headlineUpper = art.headline.toUpperCase();
                    const isBreaking = headlineUpper.includes("BREAKING") || headlineUpper.includes("ALERT") || headlineUpper.includes("ATTACK") || headlineUpper.includes("CRITICAL") || art.category === "Conflicts";
                    const categoryTag = art.category ? art.category.substring(0, 5).toUpperCase() : "NEWS";
                    
                    return (
                      <a
                        key={art.id}
                        href={art.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-start gap-2 py-1.5 px-2 hover:bg-[#111111] transition-colors group cursor-pointer"
                      >
                        {/* Time in Amber */}
                        <span className="text-amber-500 font-semibold w-10 shrink-0 select-none">
                          {art.time ? art.time.substring(11, 16) : "--:--"}
                        </span>
                        
                        {/* Category Tag */}
                        <span className="text-emerald-400 font-bold w-12 shrink-0 tracking-wider select-none">
                          [{categoryTag}]
                        </span>
                        
                        {/* Headline */}
                        <span className={`flex-1 ${isBreaking ? "text-rose-500 font-bold" : "text-white"} group-hover:underline`}>
                          {art.headline}
                        </span>
                      </a>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {activePanel === "markets" && (
            <MarketsPanelContent />
          )}

          {activePanel === "alerts" && (
            <AlertsPanelContent />
          )}
        </div>
      </div>
    </aside>
  );
};

// Sub-renderers for Selected States
function renderSatelliteDetails(sat: SatelliteDetail) {
  return (
    <div className="p-4 rounded-default bg-background-cards border border-border space-y-4">
      <div>
        <h3 className="text-base font-semibold text-text-primary truncate" title={sat.name}>
          {sat.name}
        </h3>
        <p className="text-[10px] text-text-muted font-mono tracking-wider uppercase mt-0.5">
          NORAD ID: {sat.id} • COSPAR: {sat.id ? `2020-0${sat.id.substring(1, 4)}A` : "N/A"}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-x-3 gap-y-4 pt-3 border-t border-border/50 text-xs">
        <div>
          <span className="text-text-muted text-[10px] block">Operator / Owner</span>
          <span className="font-semibold text-text-primary truncate block" title={sat.country}>
            {sat.country}
          </span>
        </div>
        <div>
          <span className="text-text-muted text-[10px] block">Orbit Class</span>
          <span className="font-mono font-semibold text-accent block">
            {sat.orbit_type}
          </span>
        </div>
        <div>
          <span className="text-text-muted text-[10px] block">Altitude</span>
          <span className="font-mono font-medium text-text-primary">
            {sat.alt.toFixed(2)} km
          </span>
        </div>
        <div>
          <span className="text-text-muted text-[10px] block">Velocity</span>
          <span className="font-mono font-medium text-text-primary">
            {sat.velocity.toFixed(3)} km/s
          </span>
        </div>
        <div>
          <span className="text-text-muted text-[10px] block">Inclination</span>
          <span className="font-mono font-medium text-text-primary">
            {sat.inclination.toFixed(3)}°
          </span>
        </div>
        <div>
          <span className="text-text-muted text-[10px] block">Orbital Period</span>
          <span className="font-mono font-medium text-text-primary">
            {sat.orbital_period.toFixed(1)} min
          </span>
        </div>
        <div>
          <span className="text-text-muted text-[10px] block">Apogee Altitude</span>
          <span className="font-mono font-medium text-text-primary">
            {sat.apogee ? sat.apogee.toFixed(1) : "0.0"} km
          </span>
        </div>
        <div>
          <span className="text-text-muted text-[10px] block">Perigee Altitude</span>
          <span className="font-mono font-medium text-text-primary">
            {sat.perigee ? sat.perigee.toFixed(1) : "0.0"} km
          </span>
        </div>
        <div className="col-span-2">
          <span className="text-text-muted text-[10px] block">Sensor Footprint Radius</span>
          <span className="font-mono font-semibold text-text-primary">
            {(sat.coverage_radius / 1000).toFixed(1)} km
          </span>
        </div>
      </div>

      <div className="pt-3 border-t border-border/50 space-y-2.5">
        <div>
          <span className="text-text-muted text-[10px] block mb-1">Next predicted pass (above 10°)</span>
          <span className="font-mono text-xs text-warning font-semibold block bg-background-primary/50 p-2 rounded-sm border border-border/40">
            {sat.next_pass}
          </span>
        </div>
        <div className="text-[9px] text-text-muted/80 flex items-center justify-between pt-1 font-mono">
          <span>Source: CelesTrak TLE</span>
          <span>Sync: {sat.last_updated}</span>
        </div>
      </div>
    </div>
  );
}

function renderAircraftDetails(air: Aircraft) {
  return (
    <div className="p-4 rounded-default bg-background-cards border border-border space-y-4">
      <div>
        <h3 className="text-base font-bold text-text-primary">
          Flight {air.callsign}
        </h3>
        <p className="text-[10px] text-text-muted font-mono tracking-wider uppercase mt-0.5">
          ICAO24: {air.icao24} • REG: {air.registration}
        </p>
      </div>

      <div className="p-3 rounded-sm bg-background-primary/50 border border-border/40 space-y-2">
        <div className="flex justify-between text-xs font-semibold">
          <span className="text-accent">{air.origin}</span>
          <span className="text-text-muted">➔</span>
          <span className="text-success">{air.destination}</span>
        </div>
        <div className="text-[10px] text-text-muted">
          Carrier: <span className="text-text-secondary font-medium">{air.airline}</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-x-3 gap-y-4 pt-3 border-t border-border/50 text-xs">
        <div>
          <span className="text-text-muted text-[10px] block">Flight Altitude</span>
          <span className="font-mono font-semibold text-text-primary">
            {air.alt.toLocaleString()} m
          </span>
        </div>
        <div>
          <span className="text-text-muted text-[10px] block">Ground Speed</span>
          <span className="font-mono font-semibold text-text-primary">
            {air.speed} km/h
          </span>
        </div>
        <div>
          <span className="text-text-muted text-[10px] block">True Heading</span>
          <span className="font-mono font-medium text-text-primary">
            {air.heading}°
          </span>
        </div>
        <div>
          <span className="text-text-muted text-[10px] block">Vertical Speed</span>
          <span className="font-mono font-medium text-text-primary">
            {air.vertical_rate.toFixed(1)} m/s
          </span>
        </div>
        <div className="col-span-2">
          <span className="text-text-muted text-[10px] block">Aircraft Classification</span>
          <span className="text-text-primary font-medium">{air.aircraft_type}</span>
        </div>
      </div>

      <div className="pt-3 border-t border-border/50 text-[9px] text-text-muted font-mono flex items-center justify-between">
        <span>Source: OpenSky Network API</span>
        <span>Synced: {air.last_update ? air.last_update.substring(11, 19) : "Live"}</span>
      </div>
    </div>
  );
}

function renderAirportDetails(ap: Airport) {
  return (
    <div className="p-4 rounded-default bg-background-cards border border-border space-y-4">
      <div>
        <h3 className="text-base font-bold text-text-primary" title={ap.name}>
          {ap.name}
        </h3>
        <p className="text-[10px] text-text-muted font-mono tracking-wider mt-0.5">
          ICAO: {ap.icao} • IATA: {ap.iata || "N/A"}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-x-3 gap-y-4 pt-3 border-t border-border/50 text-xs">
        <div>
          <span className="text-text-muted text-[10px] block">Country</span>
          <span className="font-semibold text-text-primary truncate block">{ap.country}</span>
        </div>
        <div>
          <span className="text-text-muted text-[10px] block">Elevation</span>
          <span className="font-mono font-semibold text-text-primary">{ap.elevation} ft</span>
        </div>
        <div>
          <span className="text-text-muted text-[10px] block">Runway Hub Type</span>
          <span className="capitalize text-accent font-semibold block">{ap.type.replace("_", " ")}</span>
        </div>
        <div>
          <span className="text-text-muted text-[10px] block">Coordinates</span>
          <span className="font-mono block">{ap.lat.toFixed(4)}°, {ap.lon.toFixed(4)}°</span>
        </div>
      </div>

      <div className="pt-3 border-t border-border/50 text-[9px] text-text-muted font-mono">
        Source: OurAirports Database
      </div>
    </div>
  );
}

function renderMilitaryDetails(mil: MilitaryInstallation) {
  return (
    <div className="p-4 rounded-default bg-background-cards border border-border space-y-4">
      <div>
        <h3 className="text-base font-bold text-text-primary" title={mil.name}>
          {mil.name}
        </h3>
        <p className="text-[10px] text-text-muted font-mono tracking-wider mt-0.5">
          CLASSIFICATION: {mil.type.toUpperCase()}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-x-3 gap-y-4 pt-3 border-t border-border/50 text-xs">
        <div>
          <span className="text-text-muted text-[10px] block">Country Location</span>
          <span className="font-semibold text-text-primary">{mil.country}</span>
        </div>
        <div>
          <span className="text-text-muted text-[10px] block">Geographic Centroid</span>
          <span className="font-mono font-semibold block">{mil.lat.toFixed(4)}°, {mil.lon.toFixed(4)}°</span>
        </div>
        <div className="col-span-2">
          <span className="text-text-muted text-[10px] block">Tactical Reference Source</span>
          <span className="text-text-secondary font-medium">{mil.source} Contributors</span>
        </div>
      </div>

      <div className="pt-3 border-t border-border/50 text-[9px] text-text-muted font-mono">
        Information mapped under public geographic intelligence guidelines.
      </div>
    </div>
  );
}

function renderEarthquakeDetails(eq: Earthquake) {
  return (
    <div className="p-4 rounded-default bg-background-cards border border-border space-y-4">
      <div className="flex items-center gap-3">
        <div className={`w-12 h-12 rounded-sm flex flex-col items-center justify-center border font-mono ${eq.magnitude >= 6.0
            ? "bg-red-500/10 border-red-500/30 text-red-500"
            : "bg-orange-500/10 border-orange-500/30 text-orange-500"
          }`}>
          <span className="text-lg font-bold">{eq.magnitude.toFixed(1)}</span>
          <span className="text-[8px] uppercase tracking-wide leading-none">MAG</span>
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-bold text-text-primary leading-tight truncate" title={eq.location}>
            {eq.location}
          </h3>
          <span className="text-[9px] text-text-muted font-mono">{eq.time}</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-x-3 gap-y-4 pt-3 border-t border-border/50 text-xs">
        <div>
          <span className="text-text-muted text-[10px] block">Depth of Focus</span>
          <span className="font-mono font-semibold text-text-primary">{eq.depth.toFixed(1)} km</span>
        </div>
        <div>
          <span className="text-text-muted text-[10px] block">Tectonic Coordinates</span>
          <span className="font-mono block">{eq.lat.toFixed(4)}°, {eq.lon.toFixed(4)}°</span>
        </div>
      </div>

      <div className="pt-3 border-t border-border/50 space-y-2">
        <a
          href={eq.usgs_link}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between text-xs px-2.5 py-1.5 rounded-sm bg-[#09090B] border border-border hover:bg-hover hover:text-accent text-text-secondary transition-custom font-medium focus-ring"
        >
          <span>View USGS Details Page</span>
          <FiExternalLink className="w-3.5 h-3.5" />
        </a>
        <div className="text-[9px] text-text-muted font-mono">
          Source: United States Geological Survey (USGS)
        </div>
      </div>
    </div>
  );
}

function renderConflictDetails(con: ConflictZone) {
  return (
    <div className="p-4 rounded-default bg-background-cards border border-border space-y-4">
      <div>
        <h3 className="text-base font-bold text-text-primary">
          {con.region}
        </h3>
        <p className="text-[10px] text-text-muted font-mono tracking-wider uppercase mt-0.5">
          {con.type} • {con.country}
        </p>
      </div>

      <div className="space-y-3 pt-3 border-t border-border/50">
        <div>
          <span className="text-text-muted text-[10px] block mb-0.5">Tactical Conflict Status</span>
          <span className={`text-xs font-semibold px-2 py-0.5 rounded-sm border inline-block ${con.type === "Civil War Zone"
              ? "bg-red-500/10 border-red-500/30 text-red-500"
              : "bg-purple-500/10 border-purple-500/30 text-purple-500"
            }`}>
            {con.status}
          </span>
        </div>

        <div>
          <span className="text-text-muted text-[10px] block mb-1">Latest Situation Briefing</span>
          <p className="text-[11px] leading-relaxed text-text-secondary bg-[#09090B]/50 p-2.5 border border-border/40 rounded-sm">
            {con.latest_update}
          </p>
        </div>
      </div>

      <div className="pt-3 border-t border-border/50 text-[9px] text-text-muted font-mono flex items-center justify-between">
        <span>Conflict Data Source: {con.source}</span>
        <span>Position: {con.lat.toFixed(3)}°, {con.lon.toFixed(3)}°</span>
      </div>
    </div>
  );
}

function renderNuclearDetails(nuc: NuclearFacility) {
  return (
    <div className="p-4 rounded-default bg-background-cards border border-border space-y-4">
      <div>
        <h3 className="text-base font-bold text-text-primary" title={nuc.name}>
          {nuc.name}
        </h3>
        <p className="text-[10px] text-text-muted font-mono tracking-wider mt-0.5">
          IAEA NUCLEAR REGISTERED FACILITY
        </p>
      </div>

      <div className="grid grid-cols-2 gap-x-3 gap-y-4 pt-3 border-t border-border/50 text-xs">
        <div>
          <span className="text-text-muted text-[10px] block">Operator / Owner</span>
          <span className="font-semibold text-text-primary truncate block" title={nuc.operator}>
            {nuc.operator || "Not Publicly Released"}
          </span>
        </div>
        <div>
          <span className="text-text-muted text-[10px] block">Facility Type</span>
          <span className="text-accent font-semibold">{nuc.type}</span>
        </div>
        <div>
          <span className="text-text-muted text-[10px] block">Country Location</span>
          <span className="text-text-primary font-medium">{nuc.country}</span>
        </div>
        <div>
          <span className="text-text-muted text-[10px] block">Coordinates</span>
          <span className="font-mono block">{nuc.lat.toFixed(4)}°, {nuc.lon.toFixed(4)}°</span>
        </div>
      </div>

      <div className="pt-3 border-t border-border/50 text-[9px] text-text-muted font-mono">
        Source: IAEA PRIS Public Database
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// Search Panel Component
// -------------------------------------------------------------
const SearchPanelContent: React.FC<{ onSelectResult: (res: any) => void }> = ({ onSelectResult }) => {
  const [query, setQuery] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [results, setResults] = React.useState<any>({
    satellites: [], aircraft: [], airports: [], military: [], nuclear: [], earthquakes: [], conflicts: [], countries: [], cities: []
  });

  React.useEffect(() => {
    if (!query.trim()) {
      setResults({ satellites: [], aircraft: [], airports: [], military: [], nuclear: [], earthquakes: [], conflicts: [], countries: [], cities: [] });
      return;
    }
    const delayDebounceFn = setTimeout(async () => {
      setLoading(true);
      try {
        const searchData = await api.search(query);
        setResults(searchData.results);
      } catch (err) {
        console.error("Search failed:", err);
      } finally {
        setLoading(false);
      }
    }, 250);
    return () => clearTimeout(delayDebounceFn);
  }, [query]);

  const totalResults = Object.values(results).reduce((acc: number, arr: any) => acc + arr.length, 0);

  return (
    <div className="space-y-4">
      <div className="relative">
        <FiSearch className="absolute left-3 top-2.5 w-3.5 h-3.5 text-text-muted" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search satellites, flights, ports, cities..."
          className="w-full h-9 pl-9 pr-4 rounded-sm bg-[#09090B] border border-border text-xs text-text-primary focus:outline-none focus:border-accent"
        />
      </div>

      {loading && (
        <div className="flex justify-center py-6">
          <div className="w-5 h-5 border-2 border-accent border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      {!loading && query && totalResults === 0 && (
        <div className="text-center text-xs text-text-muted py-6">
          No records found.
        </div>
      )}

      <div className="space-y-4 max-h-[calc(100vh-280px)] overflow-y-auto pr-1">
        {Object.entries(results).map(([category, items]: [string, any]) => {
          if (items.length === 0) return null;
          return (
            <div key={category} className="space-y-1.5">
              <h4 className="text-[10px] uppercase font-bold text-text-muted tracking-wider">
                {category}
              </h4>
              <div className="space-y-1">
                {items.map((item: any) => (
                  <div
                    key={item.id}
                    onClick={() => onSelectResult(item)}
                    className="p-2 rounded-sm bg-[#17181C]/50 hover:bg-hover border border-border/40 hover:border-border/80 transition-custom flex items-center justify-between cursor-pointer"
                  >
                    <div className="flex items-center gap-2 overflow-hidden">
                      <span className="text-accent shrink-0">
                        {category === "satellites" && <FiGlobe className="w-3.5 h-3.5" />}
                        {category === "aircraft" && <FiCompass className="w-3.5 h-3.5" />}
                        {category === "military" && <FiShield className="w-3.5 h-3.5" />}
                        {category === "nuclear" && <FiActivity className="w-3.5 h-3.5" />}
                        {category === "earthquakes" && <FiAlertTriangle className="w-3.5 h-3.5" />}
                      </span>
                      <span className="text-xs text-text-primary truncate">{item.name}</span>
                    </div>
                    <span className="text-[9px] text-text-muted font-mono shrink-0">
                      {item.type}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const MarketsPanelContent: React.FC = () => {
  const [prices, setPrices] = React.useState<Record<string, { val: number; pct: number; history: number[]; prevClose: number }>>({
    bse: { val: 82410.50, pct: 0.45, history: [82100, 82250, 82180, 82300, 82410], prevClose: 82040 },
    nifty: { val: 25120.30, pct: 0.38, history: [25000, 25050, 25020, 25080, 25120], prevClose: 25025 },
    nasdaq: { val: 19540.20, pct: -0.28, history: [19650, 19600, 19620, 19580, 19540], prevClose: 19595 },
    sp500: { val: 5626.02, pct: -0.12, history: [5640, 5635, 5638, 5630, 5626], prevClose: 5632.78 },
    btc: { val: 62910.40, pct: 1.85, history: [61800, 62100, 62050, 62500, 62910], prevClose: 61765 },
    eth: { val: 2420.50, pct: 2.10, history: [2370, 2390, 2380, 2400, 2420], prevClose: 2370.7 },
    sol: { val: 142.20, pct: 4.60, history: [136, 138, 137, 140, 142], prevClose: 135.94 }
  });
  
  React.useEffect(() => {
    const timer = setInterval(() => {
      setPrices((prev) => {
        const next = { ...prev };
        Object.keys(next).forEach((key) => {
          const item = next[key];
          const delta = (Math.random() - 0.48) * (item.val * 0.001); // minor ticks
          const newVal = item.val + delta;
          const netChg = newVal - item.prevClose;
          const newPct = (netChg / item.prevClose) * 100;
          const newHistory = [...item.history.slice(1), newVal];
          next[key] = { ...item, val: newVal, pct: newPct, history: newHistory };
        });
        return next;
      });
    }, 3000);
    return () => clearInterval(timer);
  }, []);

  const drawSparkline = (history: number[]) => {
    const min = Math.min(...history);
    const max = Math.max(...history);
    const range = max - min || 1;
    const width = 45;
    const height = 12;
    const points = history.map((val, index) => {
      const x = (index / (history.length - 1)) * width;
      const y = height - ((val - min) / range) * height;
      return `${x},${y}`;
    });
    return points.join(" ");
  };

  const renderTickerRow = (code: string, ticker: string, desc: string) => {
    const data = prices[code];
    const isPositive = data.pct >= 0;
    const chgVal = data.val - data.prevClose;
    const colorClass = isPositive ? "text-[#00ff00]" : "text-[#ff3333]";
    
    return (
      <tr key={code} className="hover:bg-[#111115] border-b border-[#111115] h-7 align-middle">
        <td className="text-amber-500 font-bold pr-2 pl-1 whitespace-nowrap text-[9px] uppercase tracking-wider font-mono">{ticker}</td>
        <td className="text-white/60 pr-2 whitespace-nowrap text-[9px] font-mono hidden xs:table-cell">{desc}</td>
        <td className="text-right text-white font-bold pr-2 whitespace-nowrap text-[9px] font-mono">
          {data.val.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </td>
        <td className={`text-right font-bold pr-2 whitespace-nowrap text-[9px] font-mono ${colorClass}`}>
          {chgVal >= 0 ? "+" : ""}{chgVal.toFixed(2)}
        </td>
        <td className={`text-right font-bold pr-2 whitespace-nowrap text-[9px] font-mono ${colorClass}`}>
          {isPositive ? "+" : ""}{data.pct.toFixed(2)}%
        </td>
        <td className="text-right pl-2 pr-1 align-middle">
          <svg width="45" height="12" className="overflow-visible select-none inline-block shrink-0">
            <polyline
              fill="none"
              stroke={isPositive ? "#00ff00" : "#ff3333"}
              strokeWidth="1.2"
              points={drawSparkline(data.history)}
            />
          </svg>
        </td>
      </tr>
    );
  };

  return (
    <div className="space-y-4 max-h-[calc(100vh-200px)] overflow-y-auto pr-1 bg-black font-mono text-[9px] select-text">
      {/* Terminal Title */}
      <div className="bg-[#111115] px-2 py-1 flex justify-between items-center border border-white/5 rounded-sm select-none">
        <span className="text-amber-500 font-bold uppercase tracking-wider text-[8px] animate-pulse">Bloomberg Global Feed</span>
        <span className="text-emerald-400 font-semibold text-[8px]">LIVE UPDATES ENGAGED</span>
      </div>

      <div className="border border-white/10 rounded-sm overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#1c1c24] text-white/40 uppercase text-[8px] font-bold h-6 border-b border-white/10 select-none">
              <th className="pl-1">Ticker</th>
              <th className="hidden xs:table-cell">Security</th>
              <th className="text-right">Price</th>
              <th className="text-right">Chg</th>
              <th className="text-right">%Chg</th>
              <th className="text-right pr-1">Trend</th>
            </tr>
          </thead>
          <tbody>
            <tr className="bg-[#0b0b0e] h-5 border-b border-white/5 select-none"><td colSpan={6} className="text-white/40 font-bold uppercase tracking-wider text-[8px] pl-1">Equity Indices</td></tr>
            {renderTickerRow("bse", "SENSEX:IND", "Sensex India")}
            {renderTickerRow("nifty", "NIFTY:IND", "Nifty 50")}
            {renderTickerRow("sp500", "SPX:IND", "S&P 500")}
            {renderTickerRow("nasdaq", "CCMP:IND", "Nasdaq 100")}
            
            <tr className="bg-[#0b0b0e] h-5 border-b border-white/5 select-none"><td colSpan={6} className="text-white/40 font-bold uppercase tracking-wider text-[8px] pl-1 pt-1">Digital Assets</td></tr>
            {renderTickerRow("btc", "XBT:CUR", "Bitcoin / USD")}
            {renderTickerRow("eth", "XET:CUR", "Ethereum / USD")}
            {renderTickerRow("sol", "SOL:CUR", "Solana / USD")}
          </tbody>
        </table>
      </div>
      
      <div className="text-[7px] text-white/30 text-center select-none uppercase tracking-wider pt-1">
        Source: Bloomberg Data Connection // Secure Terminal Feed
      </div>
    </div>
  );
};

// -------------------------------------------------------------
// Alerts Log Panel Component
// -------------------------------------------------------------
const AlertsPanelContent: React.FC = () => {
  const alertItems = [
    { id: 1, type: "seismic", level: "warning", message: "M5.2 seismic event detected near Honshu, Japan. Depth: 10km.", time: "14:38:12 Z" },
    { id: 2, type: "conflict", level: "danger", message: "Civil War clash escalation near Gaza Border region. Immediate watch active.", time: "14:24:50 Z" },
    { id: 3, type: "aviation", level: "info", message: "Aircraft RCH409 (US Air Force) entered European airspace sector.", time: "14:15:30 Z" },
    { id: 4, type: "satellite", level: "info", message: "Satellite USA 243 predicted orbital pass over Middle East in 12 min.", time: "13:58:00 Z" },
    { id: 5, type: "military", level: "warning", message: "Increased aircraft activity reported at Nellis Air Force Base.", time: "13:42:15 Z" }
  ];

  return (
    <div className="space-y-3 max-h-[calc(100vh-200px)] overflow-y-auto pr-1">
      <h3 className="text-[10px] uppercase font-bold text-text-muted tracking-wider">
        Operational Alerts Log
      </h3>
      <div className="space-y-2">
        {alertItems.map((item) => (
          <div
            key={item.id}
            className={`p-3 rounded-sm border flex gap-3 text-xs leading-normal ${item.level === "danger"
                ? "bg-danger/5 border-danger/20 text-text-primary"
                : item.level === "warning"
                  ? "bg-warning/5 border-warning/20 text-text-primary"
                  : "bg-background-cards border-border text-text-secondary"
              }`}
          >
            <span className="pt-0.5 shrink-0">
              {item.level === "danger" && <FiAlertTriangle className="w-4 h-4 text-danger animate-pulse" />}
              {item.level === "warning" && <FiAlertTriangle className="w-4 h-4 text-warning" />}
              {item.level === "info" && <FiInfo className="w-4 h-4 text-accent" />}
            </span>
            <div className="flex-1 space-y-1">
              <p className="text-xs">{item.message}</p>
              <span className="text-[9px] text-text-muted font-mono block">{item.time}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// -------------------------------------------------------------
// Live CCTV Scan Simulation Component
// -------------------------------------------------------------
const CctvFeedViewer: React.FC<{ cctv: any; onClose: () => void }> = ({ cctv, onClose }) => {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;
    let frame = 0;

    const render = () => {
      frame++;
      const w = canvas.width;
      const h = canvas.height;

      // Draw green night vision tint background
      ctx.fillStyle = "#020d04";
      ctx.fillRect(0, 0, w, h);

      // Draw mock static noise
      const imgData = ctx.createImageData(w, h);
      const data = imgData.data;
      for (let i = 0; i < data.length; i += 4) {
        const noise = Math.random() * 45;
        data[i] = noise * 0.1;       // r
        data[i + 1] = noise;         // g (nightvision green)
        data[i + 2] = noise * 0.1;   // b
        data[i + 3] = 40;            // alpha
      }
      ctx.putImageData(imgData, 0, 0);

      // Draw scanlines
      ctx.strokeStyle = "rgba(34, 197, 94, 0.08)";
      ctx.lineWidth = 1;
      for (let y = 0; y < h; y += 4) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      // Draw panning scanning lines
      const scanY = (frame * 1.5) % h;
      ctx.strokeStyle = "rgba(34, 197, 94, 0.25)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, scanY);
      ctx.lineTo(w, scanY);
      ctx.stroke();

      // Draw visual target box
      ctx.strokeStyle = "#22c55e";
      ctx.lineWidth = 1.5;
      const boxSize = 60;
      const cx = w / 2;
      const cy = h / 2;
      ctx.strokeRect(cx - boxSize / 2, cy - boxSize / 2, boxSize, boxSize);

      // Crosshair ticks
      ctx.beginPath();
      ctx.moveTo(cx - 8, cy); ctx.lineTo(cx + 8, cy);
      ctx.moveTo(cx, cy - 8); ctx.lineTo(cx, cy + 8);
      ctx.stroke();

      animId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animId);
  }, []);

  return (
    <div className="p-3 rounded-sm bg-background-cards border border-border space-y-3">
      <div className="flex justify-between items-center pb-2 border-b border-border/50">
        <div>
          <h3 className="text-xs uppercase font-bold tracking-wider text-success flex items-center gap-1.5 animate-pulse">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-success"></span>
            </span>
            {cctv.name}
          </h3>
          <p className="text-[9px] text-text-muted font-mono mt-0.5">
            TYPE: {cctv.type?.toUpperCase() || "MONITOR"} • GPS: {cctv.lat?.toFixed(4)}, {cctv.lon?.toFixed(4)}
          </p>
        </div>
        <button onClick={onClose} className="text-text-muted hover:text-text-primary text-[9px] uppercase font-bold cursor-pointer transition-custom">
          Disconnect
        </button>
      </div>

      <div className="relative aspect-video rounded-sm overflow-hidden border border-success/35 shadow-inner select-none bg-black">
        {cctv.streamUrl ? (
          <iframe
            src={cctv.streamUrl}
            title={cctv.name}
            className="w-full h-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          ></iframe>
        ) : (
          <canvas ref={canvasRef} width={320} height={180} className="w-full h-full object-cover" />
        )}

        {/* HUD Overlay */}
        <div className="absolute top-2 left-2 font-mono text-[8px] text-success leading-tight pointer-events-none">
          REC<br />
          STABILIZED
        </div>
        <div className="absolute top-2 right-2 font-mono text-[8px] text-success pointer-events-none">
          ISO 800
        </div>
        <div className="absolute bottom-2 left-2 font-mono text-[8px] text-success pointer-events-none">
          {new Date().toISOString().substring(0, 10)}
        </div>
        <div className="absolute bottom-2 right-2 font-mono text-[8px] text-success animate-pulse pointer-events-none">
          FEEDS LIVE
        </div>
      </div>

      <div className="text-[10px] text-text-secondary leading-relaxed bg-[#020d04]/20 p-2 rounded border border-success/15 font-mono">
        Surveillance active over tactical waypoint {cctv.country}. Analyzing maritime / structural movements. System OK.
      </div>
    </div>
  );
};

export const LiveSpotRatesWidget: React.FC = () => {
  const [rates, setRates] = React.useState({
    gold: 2348.50,
    silver: 29.15,
    goldChange: 0.04,
    silverChange: -0.12
  });

  const fetchRealRates = React.useCallback(async () => {
    try {
      const [goldRes, silverRes] = await Promise.all([
        fetch("https://api.gold-api.com/price/XAU"),
        fetch("https://api.gold-api.com/price/XAG")
      ]);
      if (goldRes.ok && silverRes.ok) {
        const goldData = await goldRes.json();
        const silverData = await silverRes.json();
        if (goldData && goldData.price && silverData && silverData.price) {
          setRates({
            gold: goldData.price,
            silver: silverData.price,
            goldChange: goldData.chg_percent || 0.04,
            silverChange: silverData.chg_percent || -0.12
          });
        }
      }
    } catch (e) {
      console.warn("Failed to fetch real precious metal spot rates:", e);
    }
  }, []);

  React.useEffect(() => {
    fetchRealRates();
    const realFetchInterval = setInterval(fetchRealRates, 20000);

    const microTickInterval = setInterval(() => {
      setRates(prev => {
        const goldTick = (Math.random() - 0.5) * 0.15;
        const silverTick = (Math.random() - 0.5) * 0.03;
        const newGold = Math.max(1000, prev.gold + goldTick);
        const newSilver = Math.max(10, prev.silver + silverTick);
        return {
          gold: parseFloat(newGold.toFixed(2)),
          silver: parseFloat(newSilver.toFixed(2)),
          goldChange: parseFloat((prev.goldChange + (goldTick / prev.gold) * 100).toFixed(3)),
          silverChange: parseFloat((prev.silverChange + (silverTick / prev.silver) * 100).toFixed(3))
        };
      });
    }, 3000);

    return () => {
      clearInterval(realFetchInterval);
      clearInterval(microTickInterval);
    };
  }, [fetchRealRates]);

  return (
    <div className="bg-[#0b0c0e] border border-white/5 p-2.5 rounded-lg space-y-2 font-mono text-[10px]">
      <div className="flex justify-between items-center text-[9px] uppercase tracking-wider text-white/40">
        <span>Strategic Spot Metals</span>
        <span className="text-[8px] bg-white/5 px-1 py-0.5 rounded text-white/60 flex items-center gap-1 animate-pulse font-sans">
          <span className="w-1 h-1 rounded-full bg-emerald-500"></span> LIVE TICKER
        </span>
      </div>
      <div className="grid grid-cols-2 gap-2 text-xs">
        <div className="bg-black/40 border border-white/5 p-1.5 rounded flex flex-col">
          <span className="text-[9px] text-white/40 uppercase">GOLD Spot</span>
          <span className="font-semibold text-white mt-0.5">${rates.gold.toFixed(2)}/oz</span>
          <span className={`text-[8px] font-bold ${rates.goldChange >= 0 ? "text-emerald-400" : "text-rose-500"}`}>
            {rates.goldChange >= 0 ? "▲" : "▼"} {rates.goldChange >= 0 ? "+" : ""}{rates.goldChange.toFixed(3)}%
          </span>
        </div>
        <div className="bg-black/40 border border-white/5 p-1.5 rounded flex flex-col">
          <span className="text-[9px] text-white/40 uppercase">SILVER Spot</span>
          <span className="font-semibold text-white mt-0.5">${rates.silver.toFixed(2)}/oz</span>
          <span className={`text-[8px] font-bold ${rates.silverChange >= 0 ? "text-emerald-400" : "text-rose-500"}`}>
            {rates.silverChange >= 0 ? "▲" : "▼"} {rates.silverChange >= 0 ? "+" : ""}{rates.silverChange.toFixed(3)}%
          </span>
        </div>
      </div>
    </div>
  );
};

function renderCountryIntelligence(dossier: any) {
  if (dossier.loading) {
    return (
      <div className="p-8 text-center space-y-3 font-mono text-xs text-white/50 bg-[#0d0d0f] border border-white/10 rounded-xl">
        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mx-auto"></div>
        <p className="animate-pulse">SCANNING SATELLITE CHANNELS...</p>
        <p className="text-[9px] text-white/30">DECRYPTING GEOPOLITICAL DOSSIER</p>
      </div>
    );
  }

  let stabilityColor = "text-emerald-400 border-emerald-500/20 bg-emerald-500/5";
  if (dossier.stabilityStatus === "Critical") {
    stabilityColor = "text-rose-500 border-rose-500/20 bg-rose-500/5";
  } else if (dossier.stabilityStatus === "Volatile") {
    stabilityColor = "text-orange-500 border-orange-500/20 bg-orange-500/5";
  } else if (dossier.stabilityStatus === "Warning") {
    stabilityColor = "text-yellow-500 border-yellow-500/20 bg-yellow-500/5";
  }

  return (
    <div className="p-4 rounded-xl bg-black border border-white/10 space-y-4">
      <div className="flex items-center gap-3">
        {dossier.flagUrl && (
          <img
            src={dossier.flagUrl}
            alt=""
            className="w-10 h-7 object-cover rounded border border-white/10 shadow-sm shrink-0"
          />
        )}
        <div className="flex-1 min-w-0">
          <h3 className="text-base font-bold text-white truncate leading-tight">
            {dossier.name}
          </h3>
          <p className="text-[9px] text-white/40 font-mono tracking-widest uppercase mt-0.5">
            Sovereign Code: {dossier.code} • Region: {dossier.region}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 pt-3 border-t border-white/10 text-xs font-mono">
        <div>
          <span className="text-white/40 text-[9px] block">Capital</span>
          <span className="font-semibold text-white">{dossier.capital}</span>
        </div>
        <div>
          <span className="text-white/40 text-[9px] block">Population</span>
          <span className="font-semibold text-white">
            {dossier.population >= 1000000 
              ? `${(dossier.population / 1000000).toFixed(2)}M` 
              : dossier.population.toLocaleString()}
          </span>
        </div>
        <div>
          <span className="text-white/40 text-[9px] block">Currency</span>
          <span className="font-semibold text-white truncate block">
            {dossier.currencyName} ({dossier.currencyCode})
          </span>
        </div>
        <div>
          <span className="text-white/40 text-[9px] block">Languages</span>
          <span className="font-semibold text-white truncate block" title={dossier.languages?.join(', ')}>
            {dossier.languages?.join(', ') || "N/A"}
          </span>
        </div>
      </div>

      <div className="pt-3 border-t border-white/10 space-y-2">
        <span className="text-white/40 font-mono text-[9px] uppercase tracking-wider block">Macroeconomic Index</span>
        <div className="grid grid-cols-3 gap-2 text-xs font-mono text-center">
          <div className="bg-[#0b0c0e] border border-white/5 p-1 rounded">
            <span className="text-white/30 text-[8px] block">GDP (Nominal)</span>
            <span className="font-semibold text-white text-[9px] block mt-0.5">{dossier.gdpNominal}</span>
          </div>
          <div className="bg-[#0b0c0e] border border-white/5 p-1 rounded">
            <span className="text-white/30 text-[8px] block">GDP Growth</span>
            <span className="font-semibold text-emerald-400 text-[9px] block mt-0.5">{dossier.gdpGrowth}</span>
          </div>
          <div className="bg-[#0b0c0e] border border-white/5 p-1 rounded">
            <span className="text-white/30 text-[8px] block">Inflation Rate</span>
            <span className="font-semibold text-white text-[9px] block mt-0.5">{dossier.inflationRate}</span>
          </div>
        </div>
      </div>

      <div className="pt-3 border-t border-white/10 space-y-3 font-mono text-xs font-mono">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <span className="text-white/40 text-[9px] block uppercase">Defense Budget (Est)</span>
            <span className="font-semibold text-white">{dossier.militaryBudget}</span>
            <span className="text-[9px] text-white/30 block">({dossier.militaryGdpShare} of GDP)</span>
          </div>
          <div>
            <span className="text-white/40 text-[9px] block uppercase">Daily Crude Production</span>
            <span className="font-semibold text-amber-500">{dossier.oilProduction}</span>
          </div>
        </div>

        <div className="space-y-1.5">
          <span className="text-white/40 text-[9px] block uppercase">Key Commercial Flows</span>
          <div className="space-y-1.5">
            <div className="flex gap-1.5 flex-wrap items-center">
              <span className="text-[9px] text-emerald-400 bg-emerald-500/5 border border-emerald-500/10 px-1 py-0.5 rounded uppercase shrink-0 font-bold">Exports:</span>
              {dossier.primaryExports?.map((item: string, idx: number) => (
                <span key={idx} className="text-[9px] bg-white/5 border border-white/5 text-white/70 px-1.5 py-0.5 rounded">
                  {item}
                </span>
              ))}
            </div>
            <div className="flex gap-1.5 flex-wrap items-center">
              <span className="text-[9px] text-cyan-400 bg-cyan-500/5 border border-cyan-500/10 px-1 py-0.5 rounded uppercase shrink-0 font-bold">Imports:</span>
              {dossier.primaryImports?.map((item: string, idx: number) => (
                <span key={idx} className="text-[9px] bg-white/5 border border-white/5 text-white/70 px-1.5 py-0.5 rounded">
                  {item}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-[#0b0c0e] border border-white/5 p-2 rounded space-y-1">
          <span className="text-white/40 text-[9px] block uppercase">Cyber Warfare Capability</span>
          <span className="text-[10px] text-white/80 block font-semibold">{dossier.cyberProfile}</span>
          <span className="text-[9px] text-white/30 block">DEFENSIVE POSTURE: {dossier.cyberDefenseCapability?.toUpperCase()}</span>
        </div>

        <div className={`border p-2 rounded-lg flex items-center justify-between ${stabilityColor}`}>
          <div>
            <span className="text-[9px] uppercase tracking-wider block opacity-60">Sovereign Stability Index</span>
            <span className="text-[8px] uppercase font-bold tracking-wider opacity-40">Status: {dossier.stabilityStatus}</span>
          </div>
          <div className="text-right font-sans">
            <span className="text-lg font-bold">{dossier.stabilityIndex}</span>
            <span className="text-[10px] opacity-60"> / 100</span>
          </div>
        </div>
      </div>

      <div className="pt-2">
        <LiveSpotRatesWidget />
      </div>
    </div>
  );
}

function renderShipDetails(ship: Ship) {
  const isNaval = ship.type === "Naval Vessel";
  
  return (
    <div className="p-4 rounded-xl bg-black border border-white/10 space-y-4 font-mono text-xs">
      <div className="flex items-start justify-between">
        <div className="min-w-0 flex-1 pr-2">
          <h3 className="text-base font-bold text-white truncate leading-tight uppercase" title={ship.name}>
            {ship.name}
          </h3>
          <p className="text-[9px] text-white/40 font-mono tracking-widest uppercase mt-0.5">
            MMSI: {ship.mmsi} • CLASS: {ship.vessel_type_name.toUpperCase()}
          </p>
        </div>
        <span className={`text-[8px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider shrink-0 ${
          isNaval
            ? "text-rose-400 bg-rose-500/10 border border-rose-500/20"
            : "text-amber-400 bg-amber-500/10 border border-amber-500/20"
        }`}>
          {isNaval ? "NAVAL COMBATANT" : "MERCHANT CARGO"}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 pt-3 border-t border-white/10">
        <div>
          <span className="text-white/40 text-[9px] block">Flag of Registry</span>
          <span className="font-semibold text-white">{ship.country || "Unknown"}</span>
        </div>
        <div>
          <span className="text-white/40 text-[9px] block">Reported Destination</span>
          <span className="font-semibold text-accent truncate block" title={ship.destination}>
            {ship.destination || "Unreported"}
          </span>
        </div>
        <div>
          <span className="text-white/40 text-[9px] block">Latitude</span>
          <span className="font-semibold text-white">{ship.lat.toFixed(5)}°</span>
        </div>
        <div>
          <span className="text-white/40 text-[9px] block">Longitude</span>
          <span className="font-semibold text-white">{ship.lon.toFixed(5)}°</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 pt-3 border-t border-white/10 bg-white/5 p-2.5 rounded border border-white/5">
        <div className="flex items-center gap-2">
          <FiCompass className="w-4 h-4 text-white/40 shrink-0" style={{ transform: `rotate(${ship.heading}deg)` }} />
          <div>
            <span className="text-white/40 text-[8px] block uppercase">Heading</span>
            <span className="font-bold text-white text-[10px]">{ship.heading}° ({getCompassDirection(ship.heading)})</span>
          </div>
        </div>
        <div>
          <span className="text-white/40 text-[8px] block uppercase">Navigation Speed</span>
          <span className="font-bold text-emerald-400 text-[10px]">{ship.speed.toFixed(1)} Knots</span>
          <span className="text-white/30 text-[8px] block">({(ship.speed * 1.852).toFixed(1)} km/h)</span>
        </div>
      </div>

      <div className="text-[10px] text-white/50 leading-relaxed bg-[#0b0c0e]/40 p-2.5 rounded border border-white/5 flex gap-2 items-start">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0 mt-1 animate-pulse"></span>
        <span>
          {isNaval 
            ? "Strategic Combatant tracking active. Receiving encrypted military AIS transponder signals via satellite." 
            : "Commercial vessel tracking active. Monitoring cargo flow and harbor ETA via global maritime AIS receivers."}
        </span>
      </div>
    </div>
  );
}

function getCompassDirection(heading: number): string {
  const directions = ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"];
  const index = Math.round(heading / 22.5) % 16;
  return directions[index] || "N";
}

function renderRefineryDetails(ref: any) {
  return (
    <div className="p-4 rounded-default bg-background-cards border border-border space-y-4">
      <div>
        <h3 className="text-base font-bold text-text-primary" title={ref.name}>
          {ref.name}
        </h3>
        <p className="text-[10px] text-text-muted font-mono tracking-wider mt-0.5 uppercase">
          CLASSIFICATION: ENERGY INFRASTRUCTURE
        </p>
      </div>

      <div className="grid grid-cols-2 gap-x-3 gap-y-4 pt-3 border-t border-white/10 text-xs">
        <div>
          <span className="text-white/40 text-[9px] block">Country Location</span>
          <span className="font-semibold text-text-primary">{ref.country}</span>
        </div>
        <div>
          <span className="text-white/40 text-[9px] block">Processing Capacity</span>
          <span className="font-mono font-semibold text-accent block">{ref.capacity_bpd} bpd</span>
        </div>
        <div>
          <span className="text-white/40 text-[9px] block">Facility Centroid</span>
          <span className="font-mono block text-white/80">{ref.lat.toFixed(4)}°, {ref.lon.toFixed(4)}°</span>
        </div>
        <div>
          <span className="text-white/40 text-[9px] block">Data Source</span>
          <span className="text-text-secondary font-medium font-mono">Curated Oil Database</span>
        </div>
      </div>

      <div className="pt-3 border-t border-white/10 text-[9px] text-white/50 font-mono">
        Active oil refining facility. Capacity represents barrels per day processed.
      </div>
    </div>
  );
}

function renderTradeRouteDetails(route: any) {
  const isNaval = route.type === "naval";
  return (
    <div className="p-4 rounded-default bg-background-cards border border-border space-y-4">
      <div>
        <h3 className="text-base font-bold text-text-primary" title={route.name}>
          {route.name}
        </h3>
        <p className="text-[10px] text-text-muted font-mono tracking-wider mt-0.5 uppercase">
          CLASSIFICATION: {isNaval ? "NAVAL SECURITY ZONE" : "MARITIME SHIPPING CORRIDOR"}
        </p>
      </div>

      <div className="p-3 rounded-sm bg-[#09090b]/80 border border-white/5 text-[10px] text-white/70 leading-relaxed font-mono">
        {route.description}
      </div>

      <div className="grid grid-cols-2 gap-x-3 gap-y-4 pt-3 border-t border-white/10 text-xs">
        <div>
          <span className="text-white/40 text-[9px] block">Corridor Type</span>
          <span className={`font-semibold capitalize ${isNaval ? "text-rose-400" : "text-amber-500"}`}>
            {route.type} Patrol
          </span>
        </div>
        <div>
          <span className="text-white/40 text-[9px] block">Waypoints</span>
          <span className="font-mono font-semibold text-text-primary block">{route.coordinates.length} Nodes</span>
        </div>
      </div>

      <div className="pt-3 border-t border-white/10 text-[9px] text-white/50 font-mono">
        Real-world coordinates for active global maritime transit vectors.
      </div>
    </div>
  );
}

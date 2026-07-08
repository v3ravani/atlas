import React from "react";
import { 
  FiSearch, 
  FiGlobe, 
  FiMapPin, 
  FiX, 
  FiShield, 
  FiZap, 
  FiActivity, 
  FiAlertTriangle,
  FiCompass
} from "react-icons/fi";
import { api } from "../../services/api";
import type { SearchResultItem } from "../../services/api";
import { OIL_REFINERIES, GLOBAL_TRADE_ROUTES, NAVAL_PATROL_ROUTES } from "../../services/tradeRoutes";

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectResult: (result: SearchResultItem) => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  isOpen,
  onClose,
  onSelectResult,
}) => {
  const [query, setQuery] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [results, setResults] = React.useState<{
    satellites: SearchResultItem[];
    aircraft: SearchResultItem[];
    airports: SearchResultItem[];
    military: SearchResultItem[];
    nuclear: SearchResultItem[];
    earthquakes: SearchResultItem[];
    conflicts: SearchResultItem[];
    countries: SearchResultItem[];
    cities: SearchResultItem[];
    refineries: SearchResultItem[];
    tradeRoutes: SearchResultItem[];
  }>({ 
    satellites: [], 
    aircraft: [],
    airports: [],
    military: [],
    nuclear: [],
    earthquakes: [],
    conflicts: [],
    countries: [], 
    cities: [],
    refineries: [],
    tradeRoutes: []
  });
  
  const [selectedIndex, setSelectedIndex] = React.useState(0);
  const inputRef = React.useRef<HTMLInputElement>(null);

  // Flattened results for keyboard navigation
  const flatResults = React.useMemo(() => {
    return [
      ...results.satellites,
      ...results.aircraft,
      ...results.airports,
      ...results.military,
      ...results.nuclear,
      ...results.earthquakes,
      ...results.conflicts,
      ...results.countries,
      ...results.cities,
      ...results.refineries,
      ...results.tradeRoutes,
    ];
  }, [results]);

  // Handle focus and reset state
  React.useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 50);
      setQuery("");
      setResults({ 
        satellites: [], 
        aircraft: [],
        airports: [],
        military: [],
        nuclear: [],
        earthquakes: [],
        conflicts: [],
        countries: [], 
        cities: [],
        refineries: [],
        tradeRoutes: []
      });
      setSelectedIndex(0);
    }
  }, [isOpen]);

  // Fetch search results from backend
  React.useEffect(() => {
    if (!query.trim()) {
      setResults({ 
        satellites: [], 
        aircraft: [],
        airports: [],
        military: [],
        nuclear: [],
        earthquakes: [],
        conflicts: [],
        countries: [], 
        cities: [],
        refineries: [],
        tradeRoutes: []
      });
      return;
    }

    const delayDebounceFn = setTimeout(async () => {
      setLoading(true);
      try {
        const searchData = await api.search(query);
        
        // Local filtering
        const query_lower = query.toLowerCase();
        
        const localRefineries = OIL_REFINERIES.filter(
          r => r.name.toLowerCase().includes(query_lower) || r.country.toLowerCase().includes(query_lower)
        ).map(r => ({
          id: r.id,
          name: r.name,
          type: "Oil Refinery" as const,
          lat: r.lat,
          lon: r.lon,
          country: r.country
        }));

        const localRoutes = [...GLOBAL_TRADE_ROUTES, ...NAVAL_PATROL_ROUTES].filter(
          route => route.name.toLowerCase().includes(query_lower) || route.description.toLowerCase().includes(query_lower)
        ).map(route => {
          const mid = Math.floor(route.coordinates.length / 2);
          return {
            id: route.id,
            name: route.name,
            type: "Marine Route" as const,
            lat: route.coordinates[mid][1],
            lon: route.coordinates[mid][0],
            country: route.type === "naval" ? "Naval Patrol Area" : "International Waters"
          };
        });

        setResults({
          ...searchData.results,
          refineries: localRefineries,
          tradeRoutes: localRoutes
        });
        setSelectedIndex(0);
      } catch (err) {
        console.error("Search failed:", err);
      } finally {
        setLoading(false);
      }
    }, 200); // Debounce search

    return () => clearTimeout(delayDebounceFn);
  }, [query]);

  // Keyboard navigation
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;

      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((prev) => 
          flatResults.length === 0 ? 0 : (prev + 1) % flatResults.length
        );
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((prev) => 
          flatResults.length === 0 ? 0 : (prev - 1 + flatResults.length) % flatResults.length
        );
      } else if (e.key === "Enter") {
        e.preventDefault();
        if (flatResults[selectedIndex]) {
          onSelectResult(flatResults[selectedIndex]);
          onClose();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, flatResults, selectedIndex, onClose, onSelectResult]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center pt-24 bg-black/60 backdrop-blur-xs">
      {/* Backdrop tap to close */}
      <div className="fixed inset-0" onClick={onClose} />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-[620px] rounded-default bg-background-cards border border-border shadow-2xl overflow-hidden z-10 flex flex-col max-h-[550px]">
        {/* Search Input */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-border bg-background-header">
          <FiSearch className="w-4 h-4 text-text-secondary" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search satellites, aircraft, airports, military bases, conflicts, earthquakes..."
            className="flex-1 bg-transparent text-sm text-text-primary focus:outline-none placeholder-text-muted"
          />
          <button 
            onClick={onClose}
            className="p-1 rounded-sm text-text-secondary hover:bg-hover hover:text-text-primary transition-custom focus-ring"
          >
            <FiX className="w-4 h-4" />
          </button>
        </div>

        {/* Results Container */}
        <div className="flex-1 overflow-y-auto p-2">
          {loading ? (
            <div className="flex flex-col gap-2 p-2">
              <div className="h-4 bg-hover animate-pulse rounded-sm w-1/4 mb-2" />
              <div className="h-10 bg-hover/50 animate-pulse rounded-sm w-full" />
              <div className="h-10 bg-hover/50 animate-pulse rounded-sm w-full" />
            </div>
          ) : query.trim() === "" ? (
            <div className="p-8 text-center text-xs text-text-muted leading-relaxed">
              Type to search global layers:<br/>
              • Satellites (e.g. "ISS") • Aircraft (e.g. "BAW227") • Airports (e.g. "JFK")<br/>
              • Military Bases (e.g. "Ramstein") • Earthquakes • Nuclear Sites • Conflicts
            </div>
          ) : flatResults.length === 0 ? (
            <div className="p-8 text-center text-xs text-text-muted">
              No intelligence parameters match "{query}"
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {renderGroup("Satellites", results.satellites, flatResults, selectedIndex, onSelectResult, onClose, <FiGlobe className="w-3.5 h-3.5" />)}
              {renderGroup("Aircraft", results.aircraft, flatResults, selectedIndex, onSelectResult, onClose, <FiCompass className="w-3.5 h-3.5 text-blue-500" />)}
              {renderGroup("Airports", results.airports, flatResults, selectedIndex, onSelectResult, onClose, <FiMapPin className="w-3.5 h-3.5 text-cyan-500" />)}
              {renderGroup("Military Bases", results.military, flatResults, selectedIndex, onSelectResult, onClose, <FiShield className="w-3.5 h-3.5 text-red-500" />)}
              {renderGroup("Nuclear Facilities", results.nuclear, flatResults, selectedIndex, onSelectResult, onClose, <FiZap className="w-3.5 h-3.5 text-yellow-500" />)}
              {renderGroup("Oil Refineries", results.refineries, flatResults, selectedIndex, onSelectResult, onClose, <FiZap className="w-3.5 h-3.5 text-orange-500" />)}
              {renderGroup("Marine Trade Routes", results.tradeRoutes, flatResults, selectedIndex, onSelectResult, onClose, <FiGlobe className="w-3.5 h-3.5 text-orange-400" />)}
              {renderGroup("Earthquakes", results.earthquakes, flatResults, selectedIndex, onSelectResult, onClose, <FiActivity className="w-3.5 h-3.5 text-orange-500" />)}
              {renderGroup("Conflicts & Civil Wars", results.conflicts, flatResults, selectedIndex, onSelectResult, onClose, <FiAlertTriangle className="w-3.5 h-3.5 text-purple-500" />)}
              {renderGroup("Countries", results.countries, flatResults, selectedIndex, onSelectResult, onClose, <FiMapPin className="w-3.5 h-3.5 text-text-muted" />)}
              {renderGroup("Cities", results.cities, flatResults, selectedIndex, onSelectResult, onClose, <FiMapPin className="w-3.5 h-3.5 text-text-muted" />)}
            </div>
          )}
        </div>

        {/* Footer shortcuts helper */}
        <div className="flex items-center justify-between px-4 py-2 border-t border-border bg-background-header text-[10px] text-text-muted font-mono">
          <div className="flex items-center gap-3">
            <span><kbd className="border border-border px-1 py-0.5 rounded-sm">↑↓</kbd> Navigate</span>
            <span><kbd className="border border-border px-1 py-0.5 rounded-sm">Enter</kbd> Select</span>
            <span><kbd className="border border-border px-1 py-0.5 rounded-sm">Esc</kbd> Close</span>
          </div>
          <span>ATLAS Command Center</span>
        </div>
      </div>
    </div>
  );
};

// Helper function to render result groups cleanly
function renderGroup(
  title: string, 
  items: SearchResultItem[], 
  flatResults: SearchResultItem[],
  selectedIndex: number,
  onSelectResult: (result: SearchResultItem) => void,
  onClose: () => void,
  icon: React.ReactNode
) {
  if (items.length === 0) return null;
  return (
    <div>
      <h4 className="px-2 pb-1 text-[10px] uppercase tracking-wider font-bold text-text-muted flex items-center gap-1.5 border-b border-border/20 mb-1">
        <span>{title}</span>
      </h4>
      <div className="flex flex-col gap-0.5">
        {items.map((item) => {
          const globalIndex = flatResults.indexOf(item);
          const isSelected = globalIndex === selectedIndex;
          
          let subText = `${item.type}`;
          if (item.type === "Satellite") {
            subText = `NORAD ID: ${item.id} • ${item.country}`;
          } else if (item.type === "Aircraft") {
            subText = `Active aircraft transponder • ${item.country}`;
          } else if (item.type === "Airport") {
            subText = `ICAO: ${item.icao} • IATA: ${item.iata || "N/A"} • ${item.country}`;
          } else if (item.type === "Military Installation") {
            subText = `Base location • ${item.country}`;
          } else if (item.type === "Nuclear Facility") {
            subText = `Facility footprint • ${item.country}`;
          } else if (item.type === "Earthquake") {
            subText = `Magnitude ${item.magnitude} earthquake event`;
          } else if (item.type === "Conflict Zone") {
            subText = `Active tension region`;
          } else if (item.type === "Oil Refinery") {
            subText = `Oil refinery capacity • ${item.country}`;
          } else if (item.type === "Marine Route") {
            subText = `Geospatial shipping corridor`;
          }

          return (
            <button
              key={item.id}
              onClick={() => {
                onSelectResult(item);
                onClose();
              }}
              className={`w-full flex items-center justify-between px-3 py-1.5 rounded-sm text-left transition-custom ${
                isSelected ? "bg-accent/15 text-text-primary border-l-2 border-accent" : "hover:bg-hover text-text-secondary"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span className={isSelected ? "text-accent" : "text-text-muted"}>
                  {icon}
                </span>
                <div className="flex flex-col">
                  <span className="text-xs font-semibold">{item.name}</span>
                  <span className="text-[10px] text-text-muted">{subText}</span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

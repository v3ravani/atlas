import React from "react";
import type { MappedEntity } from "../../services/overpassService";
import {
  FiDisc,
  FiMapPin,
  FiCompass,
  FiChevronDown,
  FiChevronRight,
  FiExternalLink,
  FiLoader,
  FiSearch,
} from "react-icons/fi";

export interface AreaAnalysisData {
  center: { lat: number; lon: number };
  radiusMeters: number;
  areaSqKm: number;
  entities: MappedEntity[];
  loading: boolean;
}

export interface AreaAnalysisPanelProps {
  data: AreaAnalysisData | null;
  onSelectEntity: (entity: MappedEntity) => void;
  onClose?: () => void;
}

export const AreaAnalysisPanel: React.FC<AreaAnalysisPanelProps> = ({
  data,
  onSelectEntity,
  onClose: _onClose,
}) => {
  const [collapsedCategories, setCollapsedCategories] = React.useState<
    Record<string, boolean>
  >({});
  const [searchFilter, setSearchFilter] = React.useState("");

  if (!data) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center p-6 font-mono text-white/40">
        <FiDisc className="w-12 h-12 mb-3 text-emerald-500/40 animate-pulse" />
        <span className="text-xs uppercase tracking-wider font-bold text-white/60 mb-1">
          No Circle Area Selected
        </span>
        <p className="text-[10px] leading-relaxed max-w-xs">
          Select the Circle tool on the top toolbar and draw a region on the globe to run an instant automated geospatial analysis.
        </p>
      </div>
    );
  }

  const { center, radiusMeters, areaSqKm, entities, loading } = data;

  // Group entities by category
  const grouped = React.useMemo(() => {
    const map: Record<string, MappedEntity[]> = {};
    const filtered = entities.filter((e) =>
      searchFilter
        ? e.name.toLowerCase().includes(searchFilter.toLowerCase()) ||
          e.category.toLowerCase().includes(searchFilter.toLowerCase())
        : true
    );

    for (const item of filtered) {
      if (!map[item.category]) {
        map[item.category] = [];
      }
      map[item.category].push(item);
    }

    // Sort items inside categories by distance from center
    for (const cat in map) {
      map[cat].sort((a, b) => a.distanceKm - b.distanceKm);
    }

    return map;
  }, [entities, searchFilter]);

  const categoryNames = Object.keys(grouped).sort();

  const toggleCategory = (cat: string) => {
    setCollapsedCategories((prev) => ({
      ...prev,
      [cat]: !prev[cat],
    }));
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden font-mono text-xs text-white select-none">
      {/* Header telemetry summary card */}
      <div className="p-3 bg-[#0d0d0f] border border-white/10 rounded-xl mb-3 flex flex-col gap-2 relative">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-emerald-400 font-bold uppercase tracking-wider text-[11px]">
            <FiDisc className="w-4 h-4 animate-spin-slow" />
            <span>Target Area Analysis</span>
          </div>
          {loading && (
            <span className="flex items-center gap-1 text-[9px] text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded font-bold animate-pulse">
              <FiLoader className="w-3 h-3 animate-spin" />
              Scanning OSM...
            </span>
          )}
        </div>

        <div className="grid grid-cols-3 gap-2 text-[10px] bg-black/40 p-2 rounded-lg border border-white/5">
          <div className="flex flex-col">
            <span className="text-white/40 uppercase text-[8px]">Radius</span>
            <span className="font-bold text-emerald-400">
              {(radiusMeters / 1000).toFixed(2)} km
            </span>
          </div>
          <div className="flex flex-col">
            <span className="text-white/40 uppercase text-[8px]">Area</span>
            <span className="font-bold text-sky-400">
              {areaSqKm.toFixed(2)} sq km
            </span>
          </div>
          <div className="flex flex-col">
            <span className="text-white/40 uppercase text-[8px]">Total Entities</span>
            <span className="font-bold text-purple-400">{entities.length}</span>
          </div>
        </div>

        <div className="flex items-center justify-between text-[9px] text-white/50 px-1">
          <span className="flex items-center gap-1">
            <FiCompass className="w-3 h-3 text-white/40" />
            Center: [{center.lat.toFixed(4)}°, {center.lon.toFixed(4)}°]
          </span>
        </div>
      </div>

      {/* Quick Search filter inside analysis results */}
      <div className="relative mb-3">
        <FiSearch className="absolute left-3 top-2.5 w-3.5 h-3.5 text-white/40" />
        <input
          type="text"
          value={searchFilter}
          onChange={(e) => setSearchFilter(e.target.value)}
          placeholder="Filter detected entities..."
          className="w-full bg-[#0d0d0f] border border-white/10 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white focus:border-emerald-500 focus:outline-none placeholder-white/30"
        />
      </div>

      {/* Grouped Category List */}
      <div className="flex-1 overflow-y-auto pr-1 flex flex-col gap-2">
        {categoryNames.length === 0 ? (
          <div className="text-center py-8 text-white/40 text-[11px]">
            {loading ? "Scanning open database feeds for region..." : "No matching entities detected inside this circle radius."}
          </div>
        ) : (
          categoryNames.map((cat) => {
            const items = grouped[cat];
            const isCollapsed = collapsedCategories[cat];
            return (
              <div
                key={cat}
                className="border border-white/10 rounded-xl bg-black/40 overflow-hidden"
              >
                {/* Category Header */}
                <button
                  onClick={() => toggleCategory(cat)}
                  className="w-full flex items-center justify-between p-2.5 bg-[#0d0d0f] hover:bg-white/5 transition-colors cursor-pointer text-left"
                >
                  <div className="flex items-center gap-2">
                    {isCollapsed ? (
                      <FiChevronRight className="w-3.5 h-3.5 text-white/40" />
                    ) : (
                      <FiChevronDown className="w-3.5 h-3.5 text-emerald-400" />
                    )}
                    <span className="font-bold text-white text-xs uppercase tracking-wider">
                      {cat}
                    </span>
                  </div>
                  <span className="text-[9px] bg-white/10 px-2 py-0.5 rounded-full font-bold text-emerald-400">
                    {items.length}
                  </span>
                </button>

                {/* Items List */}
                {!isCollapsed && (
                  <div className="divide-y divide-white/5 border-t border-white/5">
                    {items.map((item) => (
                      <div
                        key={item.id}
                        onClick={() => onSelectEntity(item)}
                        className="p-2.5 hover:bg-emerald-500/10 transition-colors cursor-pointer flex items-center justify-between group"
                      >
                        <div className="flex flex-col gap-0.5 max-w-[70%]">
                          <span className="font-bold text-white group-hover:text-emerald-400 transition-colors truncate">
                            {item.name}
                          </span>
                          <span className="text-[9px] text-white/40 flex items-center gap-1 truncate">
                            <FiMapPin className="w-2.5 h-2.5" />
                            [{item.lat.toFixed(4)}°, {item.lon.toFixed(4)}°]
                            {item.details ? ` • ${item.details}` : ""}
                          </span>
                        </div>

                        <div className="flex flex-col items-end gap-1">
                          <span className="text-[10px] font-bold text-emerald-400">
                            {item.distanceKm} km
                          </span>
                          <span className="text-[8px] uppercase tracking-wider text-white/30 group-hover:text-white/60 flex items-center gap-0.5">
                            FlyTo <FiExternalLink className="w-2.5 h-2.5" />
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

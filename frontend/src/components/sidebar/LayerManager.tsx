import React from "react";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";

export interface LayerState {
  satellites: boolean;
  aircraft: boolean;
  military: boolean;
  airports: boolean;
  earthquakes: boolean;
  conflicts: boolean;
  civilWars: boolean;
  nuclear: boolean;
  intelligence?: boolean;
  maritime?: boolean;
}

interface LayerManagerProps {
  layers: LayerState;
  onToggleLayer: (layerKey: keyof LayerState) => void;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

export const LayerManager: React.FC<LayerManagerProps> = ({
  layers,
  onToggleLayer,
  isOpen,
  setIsOpen,
}) => {
  const layerItems = [
    {
      key: "satellites" as keyof LayerState,
      name: "Satellites",
      color: "#FFFFFF",
      description: "Live orbital telemetry of active commercial and scientific satellites.",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="2" />
          <path d="M12 2a10 10 0 0 0-10 10" />
          <path d="M12 22a10 10 0 0 0 10-10" />
          <path d="M4.5 16.5A8 8 0 0 1 12 4" />
          <path d="M19.5 7.5A8 8 0 0 1 12 20" />
        </svg>
      )
    },
    {
      key: "aircraft" as keyof LayerState,
      name: "Aircraft",
      color: "#3B82F6", // Blue
      description: "Real-time global commercial flights and airspace tracking.",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M21 16V8a2 2 0 0 0-2-2h-3L9 2H7v4L4 8H3a1 1 0 0 0-1 1v2a1 1 0 0 0 1 1h1l3 2v4h2l7-4h3a2 2 0 0 0 2-2z" />
          <path d="M12 10h.01" />
        </svg>
      )
    },
    {
      key: "military" as keyof LayerState,
      name: "Military Installations",
      color: "#EF4444", // Red
      description: "Active naval, air, and army bases, including political boundaries.",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <polygon points="12 22 2 12 12 2 22 12 12 22" />
          <path d="M12 6v12" />
          <path d="M6 12h12" />
        </svg>
      )
    },
    {
      key: "airports" as keyof LayerState,
      name: "Airports",
      color: "#06B6D4", // Cyan
      description: "Global international airport hubs, runways, and facilities.",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
          <circle cx="12" cy="10" r="3" />
        </svg>
      )
    },
    {
      key: "earthquakes" as keyof LayerState,
      name: "Earthquakes",
      color: "#F59E0B", // Orange
      description: "Live seismic activity and tectonic disturbances (Magnitude 2.5+).",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M2 12h3l2-5 3 10 2-8 2 6 3-3h5" />
        </svg>
      )
    },
    {
      key: "conflicts" as keyof LayerState,
      name: "Conflict Zones",
      color: "#A855F7", // Purple
      description: "Regions with active military clashes and territorial disputes.",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="m21 2-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L22 22" />
          <path d="m15 15 4-4" />
        </svg>
      )
    },
    {
      key: "civilWars" as keyof LayerState,
      name: "Civil War Zones",
      color: "#991B1B", // Dark Red
      description: "Severe domestic civil wars and humanitarian emergency zones.",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
          <line x1="12" y1="9" x2="12" y2="13" />
          <line x1="12" y1="17" x2="12.01" y2="17" />
        </svg>
      )
    },
    {
      key: "nuclear" as keyof LayerState,
      name: "Nuclear Facilities",
      color: "#EAB308", // Yellow
      description: "Operational nuclear power plants, enrichment, and research sites.",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v4" />
          <path d="M12 18v4" />
          <path d="M4.93 4.93l2.83 2.83" />
          <path d="M16.24 16.24l2.83 2.83" />
          <path d="M2 12h4" />
          <path d="M18 12h4" />
          <path d="M4.93 19.07l2.83-2.83" />
          <path d="M16.24 7.76l2.83-2.83" />
        </svg>
      )
    }
  ];

  return (
    <aside 
      className={`fixed top-18 right-4 z-40 h-[calc(100vh-140px)] w-[320px] rounded-default bg-background-secondary border border-border shadow-2xl transition-all duration-300 flex flex-col select-none overflow-visible ${
        isOpen ? "translate-x-0" : "translate-x-[336px]"
      }`}
    >
      {/* Collapse Toggle Trigger button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="absolute -left-7 top-4 flex items-center justify-center w-7 h-9 rounded-l-default bg-background-secondary border-t border-l border-b border-border text-text-secondary hover:text-text-primary hover:bg-hover shadow-md z-50 focus-ring"
        title={isOpen ? "Collapse Sidebar" : "Expand Sidebar"}
      >
        {isOpen ? <FiChevronRight className="w-4 h-4" /> : <FiChevronLeft className="w-4 h-4" />}
      </button>

      {/* Title */}
      <div className="p-4 pb-3 border-b border-border flex items-center justify-between">
        <h2 className="text-xs uppercase font-bold tracking-widest text-text-secondary">
          Layer Manager
        </h2>
        <span className="text-[9px] uppercase font-bold text-accent bg-accent/10 px-1.5 py-0.5 rounded-sm">
          Interactive Map
        </span>
      </div>

      {/* Layer List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {layerItems.map((item) => {
          const isEnabled = layers[item.key];
          return (
            <div 
              key={item.key} 
              className={`p-3 rounded-default border transition-custom cursor-pointer flex items-start gap-3 ${
                isEnabled 
                  ? "bg-background-cards border-border/80 text-text-primary" 
                  : "bg-background-secondary/40 border-border/20 text-text-muted hover:border-border/40 hover:bg-background-secondary"
              }`}
              onClick={() => onToggleLayer(item.key)}
            >
              {/* Checkbox */}
              <div className="pt-0.5">
                <input 
                  type="checkbox"
                  checked={isEnabled}
                  onChange={() => {}} // Click handled by parent div
                  className="w-3.5 h-3.5 accent-accent rounded-sm cursor-pointer"
                />
              </div>

              {/* Icon & Detail */}
              <div className="flex-1 space-y-1">
                <div className="flex items-center gap-2">
                  <span style={{ color: item.color }}>
                    {item.icon}
                  </span>
                  <span className="text-xs font-semibold tracking-wide">
                    {item.name}
                  </span>
                </div>
                <p className="text-[10px] leading-relaxed text-text-secondary">
                  {item.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer System Status */}
      <div className="p-3 border-t border-border bg-[#09090B] text-[9px] text-text-muted text-center font-mono rounded-b-default">
        ATLAS geospatial core v2.0
      </div>
    </aside>
  );
};

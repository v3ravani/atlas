import React from "react";
import { TACTICAL_SYMBOLS } from "../../services/tacticalMarkersService";
import type { TacticalSymbolType } from "../../services/tacticalMarkersService";
import { FiX, FiMapPin, FiCheck } from "react-icons/fi";

export interface TacticalMarkerModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedSymbol: TacticalSymbolType;
  onSelectSymbol: (symbol: TacticalSymbolType) => void;
  markerLabel: string;
  onChangeLabel: (label: string) => void;
  markerColor: string;
  onChangeColor: (color: string) => void;
  onConfirmPlacement: () => void;
}

const PRESET_COLORS = [
  "#ef4444", // Red
  "#3b82f6", // Blue
  "#10b981", // Emerald
  "#f59e0b", // Amber
  "#8b5cf6", // Purple
  "#06b6d4", // Cyan
  "#ec4899", // Pink
  "#ffffff", // White
];

export const TacticalMarkerModal: React.FC<TacticalMarkerModalProps> = ({
  isOpen,
  onClose,
  selectedSymbol,
  onSelectSymbol,
  markerLabel,
  onChangeLabel,
  markerColor,
  onChangeColor,
  onConfirmPlacement,
}) => {
  if (!isOpen) return null;

  const symbolList = Object.values(TACTICAL_SYMBOLS);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm font-mono select-none">
      <div className="relative w-full max-w-xl bg-black border border-white/10 p-6 rounded-2xl shadow-2xl flex flex-col gap-4 text-white">
        {/* Corner HUD accents */}
        <div className="absolute top-2 left-2 w-3.5 h-3.5 border-t border-l border-white/30 pointer-events-none" />
        <div className="absolute top-2 right-2 w-3.5 h-3.5 border-t border-r border-white/30 pointer-events-none" />
        <div className="absolute bottom-2 left-2 w-3.5 h-3.5 border-b border-l border-white/30 pointer-events-none" />
        <div className="absolute bottom-2 right-2 w-3.5 h-3.5 border-b border-r border-white/30 pointer-events-none" />

        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <FiMapPin className="w-5 h-5 text-emerald-400" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">
              Tactical Map Symbols Palette
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-white/40 hover:text-white transition-colors cursor-pointer"
          >
            <FiX className="w-5 h-5" />
          </button>
        </div>

        {/* Label & Color Setup */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-[10px] uppercase text-white/50 block mb-1">
              Marker Label / Designation
            </label>
            <input
              type="text"
              value={markerLabel}
              onChange={(e) => onChangeLabel(e.target.value)}
              placeholder="e.g. Alpha Checkpoint, Cam-01"
              className="w-full bg-[#0d0d0f] border border-white/20 rounded px-3 py-1.5 text-xs text-white focus:border-emerald-500 focus:outline-none placeholder-white/30"
            />
          </div>
          <div>
            <label className="text-[10px] uppercase text-white/50 block mb-1">
              Marker Color
            </label>
            <div className="flex items-center gap-1.5 pt-1">
              {PRESET_COLORS.map((c) => (
                <button
                  key={c}
                  onClick={() => onChangeColor(c)}
                  className={`w-5 h-5 rounded-full border transition-transform cursor-pointer ${
                    markerColor === c ? "scale-125 border-white shadow-lg" : "border-white/20 opacity-70 hover:opacity-100"
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Symbol Grid (20+ items) */}
        <div>
          <label className="text-[10px] uppercase text-white/50 block mb-2">
            Select Symbol (20 Available)
          </label>
          <div className="grid grid-cols-5 gap-2 max-h-60 overflow-y-auto pr-1 border border-white/5 p-2 rounded-xl bg-[#09090b]">
            {symbolList.map((sym) => {
              const isSelected = selectedSymbol === sym.type;
              return (
                <button
                  key={sym.type}
                  onClick={() => onSelectSymbol(sym.type)}
                  className={`flex flex-col items-center justify-center p-2 rounded-lg border transition-all cursor-pointer ${
                    isSelected
                      ? "bg-emerald-500/20 border-emerald-500/60 text-emerald-400"
                      : "bg-black/40 border-white/5 text-white/60 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="mb-1"
                    style={{ color: isSelected ? markerColor : undefined }}
                  >
                    <path d={sym.svgPath} />
                  </svg>
                  <span className="text-[9px] font-medium truncate w-full text-center">
                    {sym.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer actions */}
        <div className="flex items-center justify-end gap-3 pt-2 border-t border-white/10">
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded text-xs text-white/60 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              onConfirmPlacement();
              onClose();
            }}
            className="px-4 py-1.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 shadow transition-colors cursor-pointer"
          >
            <FiCheck className="w-4 h-4" />
            <span>Engage Placement Mode</span>
          </button>
        </div>
      </div>
    </div>
  );
};

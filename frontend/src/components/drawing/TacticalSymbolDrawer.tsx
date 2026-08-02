import React from "react";
import { TACTICAL_SYMBOLS, tacticalMarkersService } from "../../services/tacticalMarkersService";
import type { TacticalSymbolType } from "../../services/tacticalMarkersService";
import { FiX, FiInfo } from "react-icons/fi";

interface TacticalSymbolDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectSymbolForClick: (symbol: TacticalSymbolType) => void;
  selectedSymbol: TacticalSymbolType;
}

export const TacticalSymbolDrawer: React.FC<TacticalSymbolDrawerProps> = ({
  isOpen,
  onClose,
  onSelectSymbolForClick,
  selectedSymbol,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed top-1/2 -translate-y-1/2 right-16 z-50 w-72 bg-black/95 border border-white/10 rounded-2xl p-3 shadow-2xl backdrop-blur-md font-mono flex flex-col gap-2 select-none">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/10 pb-2">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-xs font-bold uppercase tracking-wider text-white">
            Tactical Symbols
          </span>
        </div>
        <button
          onClick={onClose}
          className="text-white/40 hover:text-white transition-colors p-1 rounded-full hover:bg-white/10 cursor-pointer"
        >
          <FiX className="w-4 h-4" />
        </button>
      </div>

      <div className="flex items-center gap-1.5 text-[10px] text-emerald-400/90 bg-emerald-950/30 border border-emerald-500/20 px-2 py-1 rounded">
        <FiInfo className="w-3 h-3 shrink-0" />
        <span>Drag symbol onto map, or click to place.</span>
      </div>

      {/* Grid of 20+ Symbols */}
      <div className="grid grid-cols-3 gap-1.5 max-h-80 overflow-y-auto pr-1">
        {Object.values(TACTICAL_SYMBOLS).map((symbol) => {
          const isSelected = selectedSymbol === symbol.type;
          const svgDataUrl = tacticalMarkersService.generateSvgDataUrl(symbol.type, "#ef4444");

          return (
            <div
              key={symbol.type}
              draggable
              onDragStart={(e) => {
                e.dataTransfer.setData("symbolType", symbol.type);
                e.dataTransfer.effectAllowed = "copy";
              }}
              onClick={() => onSelectSymbolForClick(symbol.type)}
              className={`flex flex-col items-center justify-center p-2 rounded-xl border transition-all cursor-grab active:cursor-grabbing hover:scale-105 ${
                isSelected
                  ? "bg-emerald-500/20 border-emerald-500/50 text-white shadow-lg"
                  : "bg-white/5 border-white/10 hover:bg-white/10 text-white/70 hover:text-white"
              }`}
              title={`Drag "${symbol.label}" onto globe or click to place`}
            >
              <img
                src={svgDataUrl}
                alt={symbol.label}
                className="w-7 h-7 object-contain mb-1 pointer-events-none"
              />
              <span className="text-[9px] text-center font-bold tracking-tighter truncate w-full">
                {symbol.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

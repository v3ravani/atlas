import React from "react";
import type { DrawingType } from "../../services/drawingsService";
import {
  FiEdit3,
  FiMinus,
  FiShare2,
  FiSquare,
  FiHexagon,
  FiDisc,
  FiMapPin,
  FiRotateCcw,
  FiRotateCw,
  FiTrash2,
  FiX,
  FiCheck,
} from "react-icons/fi";

export interface DrawingToolbarProps {
  activeTool: DrawingType | "marker" | "select" | null;
  onSelectTool: (tool: DrawingType | "marker" | "select" | null) => void;
  selectedColor: string;
  onChangeColor: (color: string) => void;
  strokeWidth: number;
  onChangeStrokeWidth: (width: number) => void;
  onUndo: () => void;
  onRedo: () => void;
  onClearAll: () => void;
  canUndo: boolean;
  canRedo: boolean;
  drawingsCount: number;
  markersCount: number;
  onOpenMarkerModal: () => void;
  activeCircleRadius?: number | null;
}

const PRESET_COLORS = [
  "#ef4444", // Red
  "#3b82f6", // Blue
  "#10b981", // Emerald
  "#f59e0b", // Amber
  "#8b5cf6", // Purple
  "#06b6d4", // Cyan
  "#ffffff", // White
];

export const DrawingToolbar: React.FC<DrawingToolbarProps> = ({
  activeTool,
  onSelectTool,
  selectedColor,
  onChangeColor,
  strokeWidth: _strokeWidth,
  onChangeStrokeWidth: _onChangeStrokeWidth,
  onUndo,
  onRedo,
  onClearAll,
  canUndo,
  canRedo,
  drawingsCount,
  markersCount,
  onOpenMarkerModal,
  activeCircleRadius,
}) => {

  const tools: {
    id: DrawingType | "marker" | "select";
    label: string;
    icon: React.ReactNode;
    action?: () => void;
  }[] = [
    { id: "select", label: "Select / Edit Object", icon: <FiCheck className="w-4 h-4" /> },
    { id: "pencil", label: "Freehand Pencil", icon: <FiEdit3 className="w-4 h-4" /> },
    { id: "line", label: "Straight Line", icon: <FiMinus className="w-4 h-4" /> },
    { id: "polyline", label: "Polyline", icon: <FiShare2 className="w-4 h-4" /> },
    { id: "rectangle", label: "Rectangle", icon: <FiSquare className="w-4 h-4" /> },
    { id: "polygon", label: "Polygon", icon: <FiHexagon className="w-4 h-4" /> },
    { id: "circle", label: "Circle (Area Analysis)", icon: <FiDisc className="w-4 h-4" /> },
    {
      id: "marker",
      label: "Tactical Markers",
      icon: <FiMapPin className="w-4 h-4 text-emerald-400" />,
      action: () => {
        onSelectTool("marker");
        onOpenMarkerModal();
      },
    },
  ];

  if (!activeTool && activeCircleRadius == null) return null;

  return (
    <div className="fixed top-1/2 -translate-y-1/2 right-16 z-40 flex flex-col items-end gap-2 select-none font-mono">
      {/* Dynamic Radius Indicator HUD while drawing circle */}
      {activeCircleRadius != null && (
        <div className="bg-black/90 border border-emerald-500/40 text-emerald-400 px-3 py-1 rounded shadow-2xl text-xs font-bold tracking-wider animate-pulse flex items-center gap-2 backdrop-blur-md">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping inline-block" />
          <span>CIRCULAR RADIUS: {(activeCircleRadius / 1000).toFixed(2)} km</span>
          <span className="text-white/40">|</span>
          <span className="text-white/80">
            AREA: {(Math.PI * Math.pow(activeCircleRadius / 1000, 2)).toFixed(2)} sq km
          </span>
        </div>
      )}

      {/* Main Drawing Toolbar attached right next to the right vertical toolbar */}
      <div className="bg-black border border-white/10 rounded-2xl p-2 shadow-2xl flex flex-col items-center gap-2 backdrop-blur-md relative">
        {/* HUD Corner markers */}
        <div className="absolute top-1 left-1 w-1.5 h-1.5 border-t border-l border-white/30 pointer-events-none" />
        <div className="absolute top-1 right-1 w-1.5 h-1.5 border-t border-r border-white/30 pointer-events-none" />
        <div className="absolute bottom-1 left-1 w-1.5 h-1.5 border-b border-l border-white/30 pointer-events-none" />
        <div className="absolute bottom-1 right-1 w-1.5 h-1.5 border-b border-r border-white/30 pointer-events-none" />

        <span className="text-[8px] uppercase tracking-widest font-bold text-white/40 border-b border-white/10 pb-1 w-full text-center">
          Draw
        </span>

        <div className="grid grid-cols-2 gap-1.5 my-1">
          {tools.map((t) => {
            const isSelected = activeTool === t.id;
            return (
              <button
                key={t.id}
                onClick={() => {
                  if (t.action) {
                    t.action();
                  } else {
                    onSelectTool(isSelected ? null : t.id);
                  }
                }}
                className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-150 cursor-pointer ${
                  isSelected
                    ? "text-white bg-white/20 border border-white/30 shadow"
                    : "text-white/50 hover:text-white hover:bg-white/10 border border-transparent"
                }`}
                title={t.label}
              >
                {t.icon}
              </button>
            );
          })}
        </div>

        <div className="w-full h-[1px] bg-white/10 my-0.5" />

        {/* Color Palette Quick Selection */}
        <div className="grid grid-cols-4 gap-1 p-0.5">
          {PRESET_COLORS.map((c) => (
            <button
              key={c}
              onClick={() => onChangeColor(c)}
              className={`w-3.5 h-3.5 rounded-full border transition-transform cursor-pointer ${
                selectedColor === c ? "scale-125 border-white shadow-lg" : "border-white/20 opacity-70 hover:opacity-100"
              }`}
              style={{ backgroundColor: c }}
              title={`Select color ${c}`}
            />
          ))}
        </div>

        <div className="w-full h-[1px] bg-white/10 my-0.5" />

        {/* Actions: Undo, Redo, Clear */}
        <div className="flex items-center gap-1">
          <button
            onClick={onUndo}
            disabled={!canUndo}
            className={`w-7 h-7 rounded-lg flex items-center justify-center transition-all cursor-pointer ${
              canUndo ? "text-white/70 hover:text-white hover:bg-white/10" : "text-white/20 cursor-not-allowed"
            }`}
            title="Undo (Ctrl+Z)"
          >
            <FiRotateCcw className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={onRedo}
            disabled={!canRedo}
            className={`w-7 h-7 rounded-lg flex items-center justify-center transition-all cursor-pointer ${
              canRedo ? "text-white/70 hover:text-white hover:bg-white/10" : "text-white/20 cursor-not-allowed"
            }`}
            title="Redo (Ctrl+Y)"
          >
            <FiRotateCw className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={onClearAll}
            disabled={drawingsCount === 0 && markersCount === 0}
            className={`w-7 h-7 rounded-lg flex items-center justify-center transition-all cursor-pointer ${
              drawingsCount > 0 || markersCount > 0
                ? "text-red-400 hover:bg-red-500/20"
                : "text-white/20 cursor-not-allowed"
            }`}
            title="Clear All Drawings & Markers"
          >
            <FiTrash2 className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Active Tool Badge / Close Tool button */}
        {activeTool && (
          <button
            onClick={() => onSelectTool(null)}
            className="w-full mt-1 text-[8px] uppercase py-1 rounded bg-red-950/40 text-red-400 border border-red-500/30 hover:bg-red-900/50 flex items-center justify-center gap-1 cursor-pointer font-bold"
          >
            <span>Exit {activeTool}</span>
            <FiX className="w-3 h-3" />
          </button>
        )}
      </div>
    </div>
  );
};

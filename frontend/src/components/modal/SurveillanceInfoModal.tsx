import React from "react";
import { FiShield, FiX, FiCheck } from "react-icons/fi";

interface SurveillanceInfoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SurveillanceInfoModal: React.FC<SurveillanceInfoModalProps> = ({
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-background-primary/60 backdrop-blur-md animate-fade-in">
      <div className="relative max-w-md w-full bg-background-secondary/90 border border-border shadow-2xl rounded-default p-6 space-y-5 animate-scale-up select-none">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-border">
          <div className="flex items-center gap-2">
            <FiShield className="w-5 h-5 text-accent animate-pulse" />
            <h3 className="text-sm uppercase font-bold tracking-wider text-text-primary">
              Surveillance Grid Config
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-sm text-text-secondary hover:text-text-primary hover:bg-hover transition-custom focus-ring"
          >
            <FiX className="w-4 h-4" />
          </button>
        </div>

        {/* Body Text */}
        <div className="text-xs text-text-secondary leading-relaxed space-y-3">
          <p>
            Welcome to the **ATLAS Geospatial Surveillance Console**. The globe displays the active constellation of <span className="font-semibold text-text-primary">1,027 live satellites</span>.
          </p>
          <p>
            By default, a dynamic, real-time surveillance overlay is rendered on the globe:
          </p>

          {/* Color Guides */}
          <div className="space-y-3 pt-2">
            <div className="flex items-start gap-3 p-2.5 rounded-sm bg-background-cards border border-border">
              <span className="w-3.5 h-3.5 mt-0.5 rounded-full bg-danger border border-danger/30 flex-shrink-0" />
              <div>
                <span className="font-semibold text-text-primary block text-xs">Active Surveillance (Red)</span>
                <span className="text-[10px] text-text-muted">Currently within the footprint of one or more observing satellites in real-time.</span>
              </div>
            </div>
            
            <div className="flex items-start gap-3 p-2.5 rounded-sm bg-background-cards border border-border">
              <span className="w-3.5 h-3.5 mt-0.5 rounded-full bg-warning border border-warning/30 flex-shrink-0" />
              <div>
                <span className="font-semibold text-text-primary block text-xs">Observation Path (Yellow)</span>
                <span className="text-[10px] text-text-muted">Expected to be under satellite surveillance path within the next approximately 3 hours.</span>
              </div>
            </div>

            <div className="flex items-start gap-3 p-2.5 rounded-sm bg-background-cards border border-border">
              <span className="w-3.5 h-3.5 mt-0.5 rounded-full bg-success border border-success/30 flex-shrink-0" />
              <div>
                <span className="font-semibold text-text-primary block text-xs">Baseline / Stale (Green)</span>
                <span className="text-[10px] text-text-muted">No satellite coverage predicted soon. Baseline observation status.</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Action */}
        <div className="pt-2">
          <button
            onClick={onClose}
            className="w-full flex items-center justify-center gap-2 py-2 px-4 rounded-sm bg-accent text-background-primary hover:bg-accent/90 transition-custom text-xs font-semibold focus-ring"
          >
            <FiCheck className="w-4 h-4" />
            <span>Acknowledge & Access Console</span>
          </button>
        </div>

      </div>
    </div>
  );
};

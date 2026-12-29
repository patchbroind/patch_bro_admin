import React, { useState, useEffect } from "react";
import {
  ZoomIn,
  ZoomOut,
  RotateCw,
  Maximize2,
  X,
  RotateCcw,
  Check,
  FileText,
} from "lucide-react";
import { Button } from "@/components/ui/Button";

export function DocumentImageViewer({
  isOpen,
  onClose,
  documentData,
  workerName,
}) {
  const [scale, setScale] = useState(1);
  const [rotation, setRotation] = useState(0);

  useEffect(() => {
    if (isOpen) {
      setScale(1);
      setRotation(0);
    }
  }, [isOpen, documentData]);

  // Keyboard controls
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "+" || e.key === "=") handleZoomIn();
      if (e.key === "-") handleZoomOut();
      if (e.key === "0") handleReset();
      if (e.key.toLowerCase() === "r") handleRotate();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  if (!isOpen || !documentData) return null;

  const handleZoomIn = () => setScale((s) => Math.min(s + 0.25, 3.5));
  const handleZoomOut = () => setScale((s) => Math.max(s - 0.25, 0.5));
  const handleReset = () => {
    setScale(1);
    setRotation(0);
  };
  const handleRotate = () => setRotation((r) => (r + 90) % 360);

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-slate-950/95 backdrop-blur-md select-none animate-in fade-in-0 duration-150">
      {/* Top Header Bar */}
      <div className="h-16 px-6 border-b border-slate-800 bg-slate-900/90 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-brand-500/10 border border-brand-500/30 flex items-center justify-center text-brand-400">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white tracking-tight flex items-center gap-2">
              <span>{documentData.title || "Verification Document"}</span>
              <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-300 font-mono">
                {documentData.type || "Document"}
              </span>
            </h3>
            <p className="text-xs text-slate-400">
              Technician: <strong className="text-white">{workerName}</strong>
              {documentData.number ? ` • Doc No: ${documentData.number}` : ""}
            </p>
          </div>
        </div>

        {/* Toolbar Controls */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
            <button
              type="button"
              onClick={handleZoomOut}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              title="Zoom Out (-)"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <span className="text-[11px] font-mono font-bold text-slate-300 px-2 min-w-[42px] text-center">
              {Math.round(scale * 100)}%
            </span>
            <button
              type="button"
              onClick={handleZoomIn}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              title="Zoom In (+)"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleRotate}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors ml-1"
              title="Rotate 90° Clockwise (R)"
            >
              <RotateCw className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="px-2 py-1 text-[10px] font-bold text-slate-400 hover:text-white hover:bg-slate-800 rounded transition-colors"
              title="Reset Zoom & Rotation"
            >
              Reset
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors ml-2"
            title="Close Viewer (ESC)"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main Image Canvas */}
      <div className="flex-1 overflow-auto flex items-center justify-center p-8 relative">
        <div
          className="transition-transform duration-100 ease-out cursor-grab active:cursor-grabbing shadow-2xl rounded-xl overflow-hidden border border-slate-800 bg-slate-900"
          style={{
            transform: `scale(${scale}) rotate(${rotation}deg)`,
          }}
        >
          <img
            src={documentData.url}
            alt={documentData.title}
            className="max-h-[75vh] max-w-[85vw] object-contain select-none"
            draggable={false}
          />
        </div>
      </div>

      {/* Bottom Hint */}
      <div className="h-10 px-6 bg-slate-900/60 border-t border-slate-800 text-[11px] text-slate-500 flex items-center justify-between shrink-0">
        <span>Use mouse wheel or toolbar to zoom. Press ESC to exit.</span>
        <span>Patch Bro Document Verification Vault</span>
      </div>
    </div>
  );
}

export default DocumentImageViewer;

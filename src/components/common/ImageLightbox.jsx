import React, { useState } from "react";
import { X, ZoomIn, ZoomOut, MapPin, Calendar, Columns, Eye } from "lucide-react";
import { formatDateTime } from "@/lib/formatters";

export default function ImageLightbox({
  isOpen,
  onClose,
  title = "Evidence & Job Photos",
  beforePhotos = [],
  afterPhotos = [],
}) {
  const [activeTab, setActiveTab] = useState("all"); // 'all', 'before', 'after', 'compare'
  const [zoomLevel, setZoomLevel] = useState(1);
  const [selectedPhoto, setSelectedPhoto] = useState(null);

  if (!isOpen) return null;

  const allPhotos = [
    ...beforePhotos.map((p) => ({ ...p, type: "BEFORE" })),
    ...afterPhotos.map((p) => ({ ...p, type: "AFTER" })),
  ];

  const displayedPhotos =
    activeTab === "all"
      ? allPhotos
      : activeTab === "before"
      ? allPhotos.filter((p) => p.type === "BEFORE")
      : activeTab === "after"
      ? allPhotos.filter((p) => p.type === "AFTER")
      : allPhotos;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md overflow-hidden">
      <div className="relative w-full max-w-5xl h-[85vh] bg-slate-900 border border-slate-700 rounded-2xl flex flex-col overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-950/80 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h3 className="text-base font-semibold text-white tracking-tight">{title}</h3>
            {/* Filter Tabs */}
            <div className="flex items-center bg-slate-800/80 p-0.5 rounded-lg border border-slate-700 text-xs">
              <button
                onClick={() => { setActiveTab("all"); setSelectedPhoto(null); }}
                className={`px-3 py-1 rounded-md transition-all ${
                  activeTab === "all" ? "bg-amber-500 text-slate-950 font-semibold" : "text-slate-300 hover:text-white"
                }`}
              >
                All ({allPhotos.length})
              </button>
              <button
                onClick={() => { setActiveTab("before"); setSelectedPhoto(null); }}
                className={`px-3 py-1 rounded-md transition-all ${
                  activeTab === "before" ? "bg-amber-500 text-slate-950 font-semibold" : "text-slate-300 hover:text-white"
                }`}
              >
                Before ({beforePhotos.length})
              </button>
              <button
                onClick={() => { setActiveTab("after"); setSelectedPhoto(null); }}
                className={`px-3 py-1 rounded-md transition-all ${
                  activeTab === "after" ? "bg-amber-500 text-slate-950 font-semibold" : "text-slate-300 hover:text-white"
                }`}
              >
                After ({afterPhotos.length})
              </button>
              {beforePhotos.length > 0 && afterPhotos.length > 0 && (
                <button
                  onClick={() => { setActiveTab("compare"); setSelectedPhoto(null); }}
                  className={`px-3 py-1 rounded-md transition-all flex items-center gap-1 ${
                    activeTab === "compare" ? "bg-amber-500 text-slate-950 font-semibold" : "text-slate-300 hover:text-white"
                  }`}
                >
                  <Columns className="w-3 h-3" />
                  Side-by-Side
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {selectedPhoto && (
              <>
                <button
                  onClick={() => setZoomLevel((z) => Math.min(2.5, z + 0.25))}
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white"
                  title="Zoom In"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setZoomLevel((z) => Math.max(1, z - 0.25))}
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white"
                  title="Zoom Out"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
              </>
            )}
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="flex-1 p-6 overflow-y-auto bg-slate-950/40">
          {activeTab === "compare" ? (
            /* Side-by-side comparison mode */
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 h-full">
              <div className="flex flex-col border border-slate-800 rounded-xl overflow-hidden bg-slate-900/60">
                <div className="px-4 py-2 bg-amber-950/40 border-b border-amber-900/40 flex items-center justify-between">
                  <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">Before Service</span>
                  <span className="text-[11px] text-slate-400">{beforePhotos[0]?.caption}</span>
                </div>
                <div className="flex-1 flex items-center justify-center p-2 bg-black/40">
                  <img
                    src={beforePhotos[0]?.url}
                    alt="Before service"
                    className="max-h-[50vh] object-contain rounded-lg shadow-md"
                  />
                </div>
              </div>

              <div className="flex flex-col border border-slate-800 rounded-xl overflow-hidden bg-slate-900/60">
                <div className="px-4 py-2 bg-emerald-950/40 border-b border-emerald-900/40 flex items-center justify-between">
                  <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">After Service</span>
                  <span className="text-[11px] text-slate-400">{afterPhotos[0]?.caption}</span>
                </div>
                <div className="flex-1 flex items-center justify-center p-2 bg-black/40">
                  <img
                    src={afterPhotos[0]?.url}
                    alt="After service"
                    className="max-h-[50vh] object-contain rounded-lg shadow-md"
                  />
                </div>
              </div>
            </div>
          ) : selectedPhoto ? (
            /* Single Photo Inspection Mode */
            <div className="flex flex-col md:flex-row gap-6 h-full items-center">
              <div className="flex-1 h-full flex items-center justify-center overflow-hidden bg-black/50 rounded-xl border border-slate-800 p-2">
                <img
                  src={selectedPhoto.url}
                  alt={selectedPhoto.caption || "Inspection"}
                  style={{ transform: `scale(${zoomLevel})` }}
                  className="max-h-[60vh] max-w-full object-contain transition-transform duration-200"
                />
              </div>

              <div className="w-full md:w-80 bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4 shrink-0">
                <div className="flex items-center justify-between">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                      selectedPhoto.type === "BEFORE"
                        ? "bg-amber-950/80 text-amber-300 border border-amber-800"
                        : "bg-emerald-950/80 text-emerald-300 border border-emerald-800"
                    }`}
                  >
                    {selectedPhoto.type} PHOTO
                  </span>
                  <button
                    onClick={() => setSelectedPhoto(null)}
                    className="text-xs text-amber-400 hover:underline"
                  >
                    Back to gallery
                  </button>
                </div>

                <div>
                  <h4 className="text-xs uppercase font-semibold text-slate-400 tracking-wider">Notes / Caption</h4>
                  <p className="mt-1 text-sm text-slate-200 leading-relaxed">
                    {selectedPhoto.caption || "No description provided."}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-800 space-y-2 text-xs text-slate-400">
                  {selectedPhoto.uploaded_at && (
                    <div className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 text-slate-500" />
                      <span>{formatDateTime(selectedPhoto.uploaded_at)}</span>
                    </div>
                  )}
                  {selectedPhoto.gps && (
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-slate-500" />
                      <span>GPS: {selectedPhoto.gps.lat.toFixed(4)}, {selectedPhoto.gps.lng.toFixed(4)}</span>
                    </div>
                  )}
                  <div className="text-[11px] text-slate-500 italic mt-2">
                    Verified immutable on-device capture from worker app
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* Gallery Grid */
            displayedPhotos.length === 0 ? (
              <div className="h-full flex items-center justify-center text-slate-500 text-sm">
                No photos available in this category.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {displayedPhotos.map((photo, i) => (
                  <div
                    key={photo.id || i}
                    onClick={() => { setSelectedPhoto(photo); setZoomLevel(1); }}
                    className="group relative cursor-pointer overflow-hidden rounded-xl border border-slate-800 bg-slate-900/80 hover:border-amber-500/50 transition-all"
                  >
                    <div className="aspect-video overflow-hidden bg-black/40">
                      <img
                        src={photo.url}
                        alt={photo.caption}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                    <div className="p-3">
                      <div className="flex items-center justify-between mb-1">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            photo.type === "BEFORE"
                              ? "bg-amber-950/80 text-amber-300"
                              : "bg-emerald-950/80 text-emerald-300"
                          }`}
                        >
                          {photo.type}
                        </span>
                        <Eye className="w-3.5 h-3.5 text-slate-400 group-hover:text-amber-400 transition-colors" />
                      </div>
                      <p className="text-xs text-slate-300 line-clamp-1">{photo.caption}</p>
                    </div>
                  </div>
                ))}
              </div>
            )
          )}
        </div>
      </div>
    </div>
  );
}

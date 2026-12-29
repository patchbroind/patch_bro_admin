import React, { useState } from "react";
import {
  ShieldCheck,
  Lock,
  Maximize2,
  Minimize2,
  ZoomIn,
  ZoomOut,
  MapPin,
  Clock,
  Fingerprint,
  Check,
  Copy,
  ExternalLink,
  Layers,
  Sparkles,
  Info,
} from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { formatDateTime } from "@/lib/formatters";

export function BeforeAfterEvidenceViewer({ beforePhotos = [], afterPhotos = [] }) {
  const [activeModalPhoto, setActiveModalPhoto] = useState(null);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [copiedHash, setCopiedHash] = useState(null);
  const [viewMode, setViewMode] = useState("split"); // "split" | "tabs"
  const [activeTab, setActiveTab] = useState("before"); // for tabs view

  const handleCopyHash = (hash) => {
    navigator.clipboard.writeText(hash);
    setCopiedHash(hash);
    setTimeout(() => setCopiedHash(null), 2000);
  };

  const handleOpenZoom = (photo, type) => {
    setActiveModalPhoto({ ...photo, photoType: type });
    setZoomLevel(1);
  };

  const renderPhotoCard = (photo, type) => {
    const isBefore = type === "before";
    return (
      <div
        key={photo.id || photo.url}
        className="group relative rounded-xl overflow-hidden bg-slate-900 border border-slate-800 hover:border-slate-700 transition-all flex flex-col"
      >
        {/* Header Ribbon */}
        <div className="flex items-center justify-between px-3.5 py-2.5 bg-slate-950/80 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <span
              className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider ${
                isBefore
                  ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                  : "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
              }`}
            >
              {isBefore ? "Before Inspection" : "After Completion"}
            </span>
            <span className="text-[10px] text-slate-500 font-mono flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {photo.uploaded_at ? formatDateTime(photo.uploaded_at) : "Confirmed"}
            </span>
          </div>
          <button
            onClick={() => handleOpenZoom(photo, type)}
            className="text-slate-400 hover:text-white p-1 rounded hover:bg-slate-800 transition-colors"
            title="Inspect full resolution"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Image Container */}
        <div className="relative aspect-video bg-black/40 overflow-hidden cursor-pointer" onClick={() => handleOpenZoom(photo, type)}>
          <img
            src={photo.url}
            alt={photo.caption || type}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-3">
            <span className="text-xs text-white flex items-center gap-1 font-medium">
              <ZoomIn className="w-3.5 h-3.5 text-brand-400" /> Click to zoom & examine
            </span>
          </div>
        </div>

        {/* Caption & Technical Evidence Details */}
        <div className="p-3.5 space-y-3 flex-1 flex flex-col justify-between bg-slate-900/60">
          {photo.caption && (
            <p className="text-xs text-slate-200 font-medium line-clamp-2">{photo.caption}</p>
          )}

          <div className="space-y-2 pt-2 border-t border-slate-800/80 text-[11px]">
            {/* GPS Metadata */}
            {photo.gps && (
              <div className="flex items-center justify-between text-slate-400">
                <span className="flex items-center gap-1 text-slate-500">
                  <MapPin className="w-3 h-3 text-red-400" />
                  GPS Coords:
                </span>
                <a
                  href={`https://maps.google.com/?q=${photo.gps.lat},${photo.gps.lng}`}
                  target="_blank"
                  rel="noreferrer"
                  className="font-mono text-slate-300 hover:text-brand-400 hover:underline flex items-center gap-1"
                >
                  <span>{photo.gps.lat.toFixed(4)}°, {photo.gps.lng.toFixed(4)}°</span>
                  <ExternalLink className="w-2.5 h-2.5 opacity-70" />
                </a>
              </div>
            )}

            {/* SHA-256 Checksum */}
            {photo.sha256 && (
              <div className="flex items-center justify-between text-slate-400 gap-2">
                <span className="flex items-center gap-1 text-slate-500 shrink-0">
                  <Fingerprint className="w-3 h-3 text-indigo-400" />
                  SHA-256:
                </span>
                <div className="flex items-center gap-1.5 font-mono text-[10px] text-slate-400 bg-slate-950/80 px-1.5 py-0.5 rounded border border-slate-800 max-w-[170px] truncate">
                  <span className="truncate">{photo.sha256}</span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleCopyHash(photo.sha256);
                    }}
                    className="hover:text-white shrink-0 ml-auto"
                    title="Copy SHA-256 Hash"
                  >
                    {copiedHash === photo.sha256 ? (
                      <Check className="w-2.5 h-2.5 text-emerald-400" />
                    ) : (
                      <Copy className="w-2.5 h-2.5 text-slate-500 hover:text-white" />
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* Immutability Seal */}
            <div className="flex items-center justify-between pt-1">
              <span className="text-[10px] text-slate-500">DB Trigger:</span>
              <span className="font-mono text-[9px] text-emerald-400/90 bg-emerald-950/50 px-1.5 py-0.5 rounded border border-emerald-800/60">
                trg_job_evidence_immutable_update
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const hasPhotos = beforePhotos.length > 0 || afterPhotos.length > 0;

  if (!hasPhotos) {
    return (
      <div className="p-8 rounded-xl bg-slate-900/50 border border-slate-800 text-center space-y-2">
        <Info className="w-6 h-6 text-slate-500 mx-auto" />
        <div className="text-sm font-medium text-slate-300">No photographic evidence uploaded yet</div>
        <p className="text-xs text-slate-500">
          Field technician has not attached before/after diagnostic photos to this job sheet.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Immutability Banner */}
      <div className="p-3.5 rounded-xl bg-gradient-to-r from-slate-900 via-indigo-950/30 to-slate-900 border border-indigo-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-white uppercase tracking-wider">
                Cryptographically Sealed Evidence
              </span>
              <span className="px-1.5 py-0.2 rounded text-[9px] font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                IMMUTABLE
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Enforced by database trigger <code className="font-mono text-indigo-300">trg_job_evidence_immutable_update</code>. Hashes and EXIF metadata cannot be overwritten.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 self-end sm:self-center">
          <button
            onClick={() => setViewMode("split")}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
              viewMode === "split"
                ? "bg-slate-800 text-white border border-slate-700"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Side-by-Side
          </button>
          <button
            onClick={() => setViewMode("tabs")}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
              viewMode === "tabs"
                ? "bg-slate-800 text-white border border-slate-700"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Tabbed
          </button>
        </div>
      </div>

      {/* Main Evidence Grid */}
      {viewMode === "split" ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Before Column */}
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs font-bold text-slate-300 px-1">
              <span className="flex items-center gap-1.5 text-amber-400">
                <span className="w-2 h-2 rounded-full bg-amber-400" />
                Initial Condition ({beforePhotos.length})
              </span>
              <span className="text-[10px] text-slate-500 font-normal">Pre-service diagnosis</span>
            </div>
            {beforePhotos.length > 0 ? (
              <div className="space-y-3">
                {beforePhotos.map((p) => renderPhotoCard(p, "before"))}
              </div>
            ) : (
              <div className="p-6 rounded-xl bg-slate-900/30 border border-slate-800/80 text-center text-xs text-slate-500">
                No before photos recorded
              </div>
            )}
          </div>

          {/* After Column */}
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs font-bold text-slate-300 px-1">
              <span className="flex items-center gap-1.5 text-emerald-400">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                Completed Outcome ({afterPhotos.length})
              </span>
              <span className="text-[10px] text-slate-500 font-normal">Post-service handoff</span>
            </div>
            {afterPhotos.length > 0 ? (
              <div className="space-y-3">
                {afterPhotos.map((p) => renderPhotoCard(p, "after"))}
              </div>
            ) : (
              <div className="p-6 rounded-xl bg-slate-900/30 border border-slate-800/80 text-center text-xs text-slate-500">
                No after photos recorded
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex border-b border-slate-800">
            <button
              onClick={() => setActiveTab("before")}
              className={`px-4 py-2 text-xs font-bold border-b-2 transition-colors ${
                activeTab === "before"
                  ? "border-amber-400 text-amber-300"
                  : "border-transparent text-slate-400 hover:text-white"
              }`}
            >
              Before Photos ({beforePhotos.length})
            </button>
            <button
              onClick={() => setActiveTab("after")}
              className={`px-4 py-2 text-xs font-bold border-b-2 transition-colors ${
                activeTab === "after"
                  ? "border-emerald-400 text-emerald-300"
                  : "border-transparent text-slate-400 hover:text-white"
              }`}
            >
              After Photos ({afterPhotos.length})
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {activeTab === "before"
              ? beforePhotos.map((p) => renderPhotoCard(p, "before"))
              : afterPhotos.map((p) => renderPhotoCard(p, "after"))}
          </div>
        </div>
      )}

      {/* High-Resolution Zoom Inspection Modal */}
      <Modal
        isOpen={Boolean(activeModalPhoto)}
        onClose={() => setActiveModalPhoto(null)}
        title={
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <Maximize2 className="w-4 h-4 text-brand-400" />
            <span>
              Evidence Examination —{" "}
              {activeModalPhoto?.photoType === "before" ? "Pre-Service Condition" : "Post-Service Completion"}
            </span>
          </div>
        }
        size="xl"
        footer={
          <div className="flex items-center justify-between w-full">
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="xs"
                onClick={() => setZoomLevel((z) => Math.max(0.75, z - 0.25))}
                leftIcon={<ZoomOut className="w-3.5 h-3.5" />}
              >
                Zoom Out
              </Button>
              <span className="text-xs font-mono text-slate-400">{Math.round(zoomLevel * 100)}%</span>
              <Button
                variant="outline"
                size="xs"
                onClick={() => setZoomLevel((z) => Math.min(3, z + 0.25))}
                leftIcon={<ZoomIn className="w-3.5 h-3.5" />}
              >
                Zoom In
              </Button>
              <Button
                variant="ghost"
                size="xs"
                onClick={() => setZoomLevel(1)}
              >
                Reset
              </Button>
            </div>
            <Button variant="secondary" size="xs" onClick={() => setActiveModalPhoto(null)}>
              Close Viewer
            </Button>
          </div>
        }
      >
        {activeModalPhoto && (
          <div className="space-y-4">
            <div className="relative bg-black rounded-xl overflow-hidden max-h-[60vh] flex items-center justify-center p-2">
              <div
                className="transition-transform duration-200 origin-center"
                style={{ transform: `scale(${zoomLevel})` }}
              >
                <img
                  src={activeModalPhoto.url}
                  alt={activeModalPhoto.caption || "Evidence inspection"}
                  className="max-h-[55vh] object-contain rounded-lg"
                />
              </div>
            </div>

            {/* Inspection details bar */}
            <div className="p-3 bg-slate-900 rounded-lg border border-slate-800 space-y-2 text-xs">
              {activeModalPhoto.caption && (
                <div className="text-white font-medium">{activeModalPhoto.caption}</div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-slate-400">
                <div>
                  <span className="text-slate-500">Uploaded At: </span>
                  <span className="font-mono text-slate-300">
                    {activeModalPhoto.uploaded_at ? formatDateTime(activeModalPhoto.uploaded_at) : "N/A"}
                  </span>
                </div>
                {activeModalPhoto.gps && (
                  <div>
                    <span className="text-slate-500">EXIF Geolocation: </span>
                    <span className="font-mono text-slate-300">
                      {activeModalPhoto.gps.lat}, {activeModalPhoto.gps.lng}
                    </span>
                  </div>
                )}
                {activeModalPhoto.sha256 && (
                  <div className="sm:col-span-2">
                    <span className="text-slate-500">SHA-256 Digest: </span>
                    <span className="font-mono text-[10px] text-indigo-300 break-all">
                      {activeModalPhoto.sha256}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

export default BeforeAfterEvidenceViewer;

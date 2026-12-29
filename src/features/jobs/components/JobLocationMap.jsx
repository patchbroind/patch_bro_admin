import React from "react";
import { MapPin, Navigation, ExternalLink, Compass } from "lucide-react";

export function JobLocationMap({ address, coordinates, city, pincode }) {
  const lat = coordinates?.lat || 12.9716;
  const lng = coordinates?.lng || 77.5946;

  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
  const osmUrl = `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=16/${lat}/${lng}`;

  return (
    <div className="glass-card p-5 border-slate-800 space-y-4">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <Compass className="w-4 h-4" />
          </div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-white">
            Job Site GPS & Map Location
          </h3>
        </div>
        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-400">
          {lat.toFixed(4)}° N, {lng.toFixed(4)}° E
        </span>
      </div>

      {/* Stylized Visual Map Preview */}
      <div className="relative h-44 rounded-xl overflow-hidden border border-slate-800 bg-slate-950 flex items-center justify-center group select-none">
        {/* Radar / grid lines background simulation */}
        <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#f59e0b_1px,transparent_1px)] [background-size:16px_16px]" />
        
        {/* Concentric rings */}
        <div className="absolute w-32 h-32 rounded-full border border-amber-500/15 animate-ping opacity-30" />
        <div className="absolute w-24 h-24 rounded-full border border-amber-500/30" />
        <div className="absolute w-12 h-12 rounded-full bg-amber-500/10 border border-amber-500/40" />

        {/* Center Pin Marker */}
        <div className="relative z-10 flex flex-col items-center">
          <div className="p-2 rounded-full bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/50 animate-bounce">
            <MapPin className="w-5 h-5 fill-current" />
          </div>
          <div className="w-2 h-1 bg-amber-400/50 rounded-full blur-[1px] mt-0.5" />
        </div>

        {/* Overlay Banner with address snippet */}
        <div className="absolute bottom-2 left-2 right-2 px-3 py-1.5 rounded-lg bg-slate-900/90 backdrop-blur-md border border-slate-800 text-[11px] text-slate-300 flex items-center justify-between">
          <span className="truncate pr-2 font-medium">{address || `${city} - ${pincode}`}</span>
          <Navigation className="w-3.5 h-3.5 text-amber-400 shrink-0" />
        </div>
      </div>

      {/* Address Details & External Link Buttons */}
      <div className="space-y-2 text-xs">
        <div className="flex items-start gap-2 text-slate-300">
          <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
          <p className="leading-relaxed text-slate-200">{address}</p>
        </div>

        <div className="flex items-center gap-2 pt-2 border-t border-slate-800/80">
          <a
            href={googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5 text-amber-400" />
            <span>Open Google Maps</span>
          </a>
          <a
            href={osmUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-white text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-colors"
            title="Open in OpenStreetMap"
          >
            <span>OSM</span>
          </a>
        </div>
      </div>
    </div>
  );
}
export default JobLocationMap;

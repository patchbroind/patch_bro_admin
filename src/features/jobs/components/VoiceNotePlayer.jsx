import React, { useState, useEffect, useRef } from "react";
import { Play, Pause, RotateCcw, Volume2, VolumeX, Mic } from "lucide-react";
import { formatDateTime } from "@/lib/formatters";

export function VoiceNotePlayer({ voiceNote }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const audioRef = useRef(null);

  if (!voiceNote) {
    return (
      <div className="p-4 rounded-xl bg-slate-950/40 border border-slate-800/80 text-center text-xs text-slate-500 italic">
        No customer voice note attached to this booking.
      </div>
    );
  }

  const duration = voiceNote.duration_seconds || 30;
  const waveform = voiceNote.waveform || [
    25, 40, 60, 80, 95, 70, 50, 85, 90, 65, 45, 70, 85, 60, 40, 75, 60, 45, 30, 20,
  ];

  // Simulating playback timer if real audio source isn't playable
  useEffect(() => {
    let interval;
    if (isPlaying) {
      interval = setInterval(() => {
        setCurrentTime((prev) => {
          if (prev >= duration) {
            setIsPlaying(false);
            return 0;
          }
          return prev + 1;
        });
      }, 1000 / speed);
    }
    return () => clearInterval(interval);
  }, [isPlaying, duration, speed]);

  const togglePlay = () => {
    setIsPlaying(!isPlaying);
  };

  const handleReset = () => {
    setIsPlaying(false);
    setCurrentTime(0);
  };

  const handleSpeedCycle = () => {
    if (speed === 1) setSpeed(1.5);
    else if (speed === 1.5) setSpeed(2);
    else setSpeed(1);
  };

  const handleScrub = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const percentage = Math.max(0, Math.min(1, clickX / rect.width));
    setCurrentTime(Math.round(percentage * duration));
  };

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  const progressPercent = (currentTime / duration) * 100;

  return (
    <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-3">
      <div className="flex items-center justify-between text-xs">
        <div className="flex items-center gap-2 text-slate-300 font-semibold">
          <div className="p-1.5 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <Mic className="w-4 h-4" />
          </div>
          <span>Employer Voice Brief</span>
          {voiceNote.recorded_at && (
            <span className="text-[10px] text-slate-500 font-normal">
              • {formatDateTime(voiceNote.recorded_at)}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 text-[11px] font-mono font-medium text-slate-400">
          <span className="text-amber-400">{formatTime(currentTime)}</span>
          <span>/</span>
          <span>{formatTime(duration)}</span>
        </div>
      </div>

      {/* Waveform Visualization & Scrubber */}
      <div
        onClick={handleScrub}
        className="relative h-12 bg-slate-900/80 rounded-xl px-3 py-2 flex items-center gap-1 cursor-pointer border border-slate-800/80 hover:border-slate-700 transition-colors group select-none"
        title="Click to seek position"
      >
        {waveform.map((height, i) => {
          const barProgress = (i / waveform.length) * 100;
          const isActive = barProgress <= progressPercent;

          return (
            <div
              key={i}
              className="flex-1 flex items-center justify-center h-full"
            >
              <div
                style={{ height: `${height}%` }}
                className={`w-full max-w-[4px] rounded-full transition-all duration-150 ${
                  isActive
                    ? "bg-amber-400 shadow-sm shadow-amber-500/30"
                    : "bg-slate-700/80 group-hover:bg-slate-600/80"
                }`}
              />
            </div>
          );
        })}

        {/* Playhead line */}
        <div
          style={{ left: `${progressPercent}%` }}
          className="absolute top-1 bottom-1 w-0.5 bg-amber-300 pointer-events-none transition-all duration-100 shadow-md shadow-amber-400"
        />
      </div>

      {/* Controls Bar */}
      <div className="flex items-center justify-between pt-1">
        <div className="flex items-center gap-2">
          {/* Play/Pause Button */}
          <button
            onClick={togglePlay}
            className="w-8 h-8 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 flex items-center justify-center font-bold shadow-md shadow-amber-500/20 transition-transform active:scale-95"
            title={isPlaying ? "Pause" : "Play"}
          >
            {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
          </button>

          {/* Reset */}
          <button
            onClick={handleReset}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            title="Reset from start"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          {/* Speed cycle */}
          <button
            onClick={handleSpeedCycle}
            className="px-2 py-1 rounded-lg bg-slate-900 border border-slate-800 text-[11px] font-mono font-bold text-slate-300 hover:text-white hover:border-slate-700 transition-colors"
            title="Toggle playback speed"
          >
            {speed}x
          </button>
        </div>

        <div className="flex items-center gap-2">
          {/* Mute toggle */}
          <button
            onClick={() => setIsMuted(!isMuted)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            title={isMuted ? "Unmute" : "Mute"}
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </div>
  );
}
export default VoiceNotePlayer;

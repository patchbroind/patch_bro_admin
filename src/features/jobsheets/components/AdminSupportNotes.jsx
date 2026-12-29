import React, { useState } from "react";
import {
  FileText,
  Shield,
  Send,
  Lock,
  Clock,
  User,
  AlertCircle,
  MessageSquare,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Textarea";
import { Badge } from "@/components/ui/Badge";
import { formatDateTime } from "@/lib/formatters";

export function AdminSupportNotes({ jobSheetId, notes = [], onAddNote, isSubmitting = false }) {
  const [noteText, setNoteText] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!noteText.trim()) {
      setError("Please provide text for your audit observation note.");
      return;
    }
    setError("");
    try {
      await onAddNote?.(noteText.trim());
      setNoteText("");
    } catch (err) {
      setError(err.message || "Failed to append administrative note.");
    }
  };

  return (
    <div className="rounded-xl bg-slate-900/90 border border-slate-800 overflow-hidden shadow-sm space-y-4 p-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
            <MessageSquare className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white tracking-tight flex items-center gap-2">
              <span>Admin Support & Audit Notes</span>
              <span className="text-[10px] px-1.5 py-0.2 rounded-full font-mono bg-slate-800 text-slate-400 border border-slate-700">
                {notes.length}
              </span>
            </h3>
            <p className="text-[11px] text-slate-400">
              Append-only audit ledger for administrative observations, dispute resolution, or warranty reviews.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 text-[11px] text-emerald-400 bg-emerald-950/40 border border-emerald-800/40 px-2 py-1 rounded-md">
          <Lock className="w-3 h-3" />
          <span>Non-Destructive Append Only</span>
        </div>
      </div>

      {/* Append Note Form */}
      <form onSubmit={handleSubmit} className="space-y-3 bg-slate-950/60 p-3.5 rounded-xl border border-slate-800/80">
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-300 flex items-center justify-between">
            <span>Record New Support Note</span>
            <span className="text-[10px] text-slate-500 font-normal">
              Logged to system audit trail with your admin credentials
            </span>
          </label>
          <textarea
            rows={2}
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
            placeholder="e.g., Reviewed technician diagnostic photos with lead electrical inspector. Verified replacement part Havells invoice..."
            className="w-full text-xs bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-colors resize-none"
            disabled={isSubmitting}
          />
          {error && <div className="text-xs text-rose-400 flex items-center gap-1">{error}</div>}
        </div>

        <div className="flex items-center justify-between pt-1">
          <div className="text-[10px] text-slate-500 flex items-center gap-1">
            <Shield className="w-3 h-3 text-indigo-400" />
            <span>Admins cannot mutate confirmed job sheet items or payment splits.</span>
          </div>
          <Button
            type="submit"
            variant="primary"
            size="xs"
            disabled={!noteText.trim() || isSubmitting}
            isLoading={isSubmitting}
            leftIcon={<Send className="w-3 h-3" />}
          >
            Append Note
          </Button>
        </div>
      </form>

      {/* Notes Chronological List */}
      <div className="space-y-2.5 pt-1">
        {notes && notes.length > 0 ? (
          notes.map((item, idx) => (
            <div
              key={item.id || idx}
              className="p-3 rounded-lg bg-slate-950/50 border border-slate-800/60 space-y-1.5"
            >
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 rounded-full bg-brand-500/20 text-brand-300 flex items-center justify-center text-[10px] font-bold">
                    {item.admin_name?.[0] || "A"}
                  </div>
                  <span className="font-semibold text-white text-xs">{item.admin_name || "Admin"}</span>
                  <span
                    className={`px-1.5 py-0.2 rounded text-[9px] font-mono uppercase ${
                      item.admin_role === "super_admin"
                        ? "bg-purple-500/20 text-purple-300 border border-purple-500/30"
                        : "bg-blue-500/20 text-blue-300 border border-blue-500/30"
                    }`}
                  >
                    {item.admin_role || "admin"}
                  </span>
                </div>
                <span className="text-[10px] text-slate-500 font-mono flex items-center gap-1">
                  <Clock className="w-2.5 h-2.5" />
                  {item.created_at ? formatDateTime(item.created_at) : "Just now"}
                </span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed pl-7">{item.note}</p>
            </div>
          ))
        ) : (
          <div className="py-6 text-center text-xs text-slate-500">
            No administrative notes recorded for this job sheet yet.
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminSupportNotes;

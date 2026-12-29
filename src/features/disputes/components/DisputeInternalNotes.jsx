import React, { useState } from "react";
import { StickyNote, Send, ShieldAlert, Crown } from "lucide-react";
import { formatDateTime } from "@/lib/formatters";

/**
 * Admin internal notes thread for dispute investigation.
 * Append-only — notes cannot be edited or deleted.
 */
export default function DisputeInternalNotes({ notes = [], onAddNote, isSubmitting }) {
  const [text, setText] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    onAddNote(text.trim());
    setText("");
  };

  return (
    <div className="bg-slate-900/60 rounded-xl border border-slate-800 overflow-hidden">
      {/* Header */}
      <div className="flex items-center gap-2.5 px-4 py-3 border-b border-slate-800">
        <div className="p-1.5 rounded-lg bg-violet-950/50 border border-violet-800">
          <StickyNote className="w-4 h-4 text-violet-400" />
        </div>
        <div>
          <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-widest">Internal Notes</p>
          <p className="text-sm font-bold text-white">Admin Investigation Thread</p>
        </div>
        <div className="ml-auto bg-violet-950/50 border border-violet-800 text-violet-300 text-[10px] font-bold px-2 py-0.5 rounded-full">
          {notes.length} note{notes.length !== 1 ? "s" : ""}
        </div>
      </div>

      {/* Notes List */}
      <div className="px-4 py-3 space-y-3 max-h-72 overflow-y-auto">
        {notes.length === 0 ? (
          <p className="text-center text-xs text-slate-600 py-4">No internal notes yet. Be the first to add context.</p>
        ) : (
          notes.map((note) => (
            <NoteCard key={note.id} note={note} />
          ))
        )}
      </div>

      {/* Composer */}
      <form onSubmit={handleSubmit} className="px-4 pb-4">
        <div className="border border-slate-700 rounded-lg bg-slate-950/60 focus-within:border-violet-600 transition-colors">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Add an internal investigation note visible only to admins…"
            rows={3}
            className="w-full bg-transparent px-3 pt-3 text-sm text-slate-200 placeholder-slate-600 resize-none focus:outline-none"
          />
          <div className="flex justify-end px-3 pb-2">
            <button
              type="submit"
              disabled={isSubmitting || !text.trim()}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-bold transition-colors"
            >
              <Send className="w-3.5 h-3.5" />
              {isSubmitting ? "Posting…" : "Post Note"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

function NoteCard({ note }) {
  const isSuperAdmin = note.admin_role === "super_admin";
  return (
    <div className={`rounded-lg px-3 py-2.5 border ${isSuperAdmin ? "bg-violet-950/30 border-violet-900/60" : "bg-slate-800/40 border-slate-700/60"}`}>
      <div className="flex items-center gap-2 mb-1.5">
        <div className={`p-1 rounded-full ${isSuperAdmin ? "bg-violet-900/60" : "bg-slate-700"}`}>
          {isSuperAdmin ? (
            <Crown className="w-3 h-3 text-violet-300" />
          ) : (
            <ShieldAlert className="w-3 h-3 text-slate-400" />
          )}
        </div>
        <span className={`text-xs font-bold ${isSuperAdmin ? "text-violet-300" : "text-slate-300"}`}>
          {note.admin_name}
        </span>
        <span className={`text-[10px] px-1.5 py-0.5 rounded border ${isSuperAdmin ? "text-violet-400 bg-violet-950/50 border-violet-800" : "text-slate-500 bg-slate-900 border-slate-700"}`}>
          {isSuperAdmin ? "Super Admin" : "Admin"}
        </span>
        <span className="ml-auto text-[10px] text-slate-600">{formatDateTime(note.created_at)}</span>
      </div>
      <p className="text-sm text-slate-300 leading-relaxed pl-7">{note.note}</p>
    </div>
  );
}

import React, { useState } from "react";
import { MessageSquare, Shield, Search, User, Wrench, Bell } from "lucide-react";
import { formatDateTime } from "@/lib/formatters";

export function JobChatTranscript({ messages = [] }) {
  const [filterQuery, setFilterQuery] = useState("");

  const filteredMessages = messages.filter((m) =>
    m.text.toLowerCase().includes(filterQuery.toLowerCase()) ||
    m.sender_name.toLowerCase().includes(filterQuery.toLowerCase())
  );

  return (
    <div className="glass-card p-5 border-slate-800 space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-sky-500/10 text-sky-400 border border-sky-500/20">
            <MessageSquare className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">
              In-App Chat Transcript
            </h3>
            <span className="text-[10px] text-slate-500">
              Read-only evidentiary transcript captured by platform
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-900 border border-slate-800 text-slate-400">
            <Shield className="w-3 h-3 text-amber-400" />
            Audit Sealed
          </span>
          <span className="text-xs font-mono text-slate-400">
            {messages.length} msgs
          </span>
        </div>
      </div>

      {/* Filter Input */}
      {messages.length > 3 && (
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={filterQuery}
            onChange={(e) => setFilterQuery(e.target.value)}
            placeholder="Search transcript dialog..."
            className="w-full pl-8 pr-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
          />
        </div>
      )}

      {/* Messages Feed */}
      <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
        {filteredMessages.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-500 italic">
            {messages.length === 0
              ? "No chat messages exchanged between parties."
              : "No messages match your search query."}
          </div>
        ) : (
          filteredMessages.map((msg) => {
            const isEmployer = msg.sender_role === "employer";
            const isWorker = msg.sender_role === "worker";
            const isSystem = msg.sender_role === "system";

            if (isSystem) {
              return (
                <div key={msg.id} className="flex items-center justify-center my-2">
                  <div className="px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-[11px] text-slate-400 flex items-center gap-1.5 shadow-sm">
                    <Bell className="w-3 h-3 text-amber-400" />
                    <span>{msg.text}</span>
                    <span className="text-[9px] text-slate-500 ml-1 font-mono">
                      {formatDateTime(msg.timestamp)}
                    </span>
                  </div>
                </div>
              );
            }

            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isEmployer ? "items-start" : "items-end"}`}
              >
                <div className="flex items-center gap-1.5 mb-1 px-1">
                  <span
                    className={`inline-flex items-center gap-1 text-[10px] font-bold px-1.5 py-0.2 rounded ${
                      isEmployer
                        ? "bg-sky-950/70 text-sky-300 border border-sky-800/80"
                        : "bg-emerald-950/70 text-emerald-300 border border-emerald-800/80"
                    }`}
                  >
                    {isEmployer ? (
                      <>
                        <User className="w-2.5 h-2.5" /> Customer
                      </>
                    ) : (
                      <>
                        <Wrench className="w-2.5 h-2.5" /> Technician
                      </>
                    )}
                  </span>
                  <span className="text-[11px] font-semibold text-slate-300">
                    {msg.sender_name}
                  </span>
                  <span className="text-[10px] text-slate-500 font-mono">
                    {formatDateTime(msg.timestamp)}
                  </span>
                </div>

                <div
                  className={`max-w-[85%] p-3 rounded-2xl text-xs leading-relaxed ${
                    isEmployer
                      ? "bg-slate-900/90 border border-slate-800 text-slate-200 rounded-tl-sm"
                      : "bg-amber-500/10 border border-amber-500/20 text-slate-200 rounded-tr-sm"
                  }`}
                >
                  <p>{msg.text}</p>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
export default JobChatTranscript;

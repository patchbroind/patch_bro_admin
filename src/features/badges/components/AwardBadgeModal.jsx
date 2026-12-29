import React, { useState } from "react";
import Modal from "@/components/ui/Modal";
import { Award, Search } from "lucide-react";

export default function AwardBadgeModal({ isOpen, onClose, badge, workers = [], onAward, isLoading }) {
  const [selectedWorker, setSelectedWorker] = useState(null);
  const [reason, setReason] = useState("");
  const [search, setSearch] = useState("");

  const filtered = workers.filter(
    (w) =>
      w.full_name?.toLowerCase().includes(search.toLowerCase()) ||
      w.phone?.includes(search)
  );

  const handleAward = () => {
    if (!selectedWorker) return;
    onAward({
      badgeId: badge?.id,
      workerId: selectedWorker.id,
      workerName: selectedWorker.full_name,
      workerPhone: selectedWorker.phone,
      workerAvatar: selectedWorker.avatar_url,
      reason,
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Award Badge: ${badge?.name || ""}`}
      subtitle="Manually award this badge to a technician"
      size="md"
      footer={
        <>
          <button onClick={onClose} className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white">
            Cancel
          </button>
          <button
            onClick={handleAward}
            disabled={isLoading || !selectedWorker}
            className="px-4 py-2 bg-brand-500 hover:bg-brand-400 disabled:opacity-40 disabled:cursor-not-allowed text-slate-950 font-bold text-xs rounded-lg flex items-center gap-2"
          >
            <Award className="w-4 h-4" />
            {isLoading ? "Awarding…" : "Award Badge"}
          </button>
        </>
      }
    >
      <div className="space-y-4 text-xs">
        {/* Worker Search */}
        <div>
          <label className="block text-slate-400 font-semibold mb-1.5">Select Technician</label>
          <div className="relative mb-2">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or phone…"
              className="w-full pl-8 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none focus:border-brand-600"
            />
          </div>
          <div className="max-h-40 overflow-y-auto space-y-1">
            {filtered.slice(0, 20).map((w) => (
              <button
                key={w.id}
                onClick={() => setSelectedWorker(w)}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg border transition-all text-left ${
                  selectedWorker?.id === w.id
                    ? "bg-brand-950/50 border-brand-700 text-brand-300"
                    : "bg-slate-900/60 border-slate-800 text-slate-300 hover:border-slate-600"
                }`}
              >
                {w.avatar_url ? (
                  <img src={w.avatar_url} alt={w.full_name} className="w-7 h-7 rounded-full object-cover flex-shrink-0" />
                ) : (
                  <div className="w-7 h-7 rounded-full bg-slate-700 flex-shrink-0" />
                )}
                <div>
                  <p className="font-semibold">{w.full_name}</p>
                  <p className="text-slate-500 font-mono text-[10px]">{w.phone}</p>
                </div>
                {selectedWorker?.id === w.id && (
                  <span className="ml-auto text-brand-400">✓</span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Reason */}
        <div>
          <label className="block text-slate-400 font-semibold mb-1">Award Reason</label>
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={2}
            placeholder="Why is this badge being manually awarded? (stored in audit log)"
            className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 resize-none focus:outline-none focus:border-brand-600"
          />
        </div>
      </div>
    </Modal>
  );
}

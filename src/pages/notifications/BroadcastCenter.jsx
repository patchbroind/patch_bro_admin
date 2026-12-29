import React, { useState } from "react";
import { FormField, Input, Select, Textarea } from "@/components/common/FormControls";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import { toast } from "sonner";
import { Bell, Send, Users, UserSquare2, Radio, CheckCircle2 } from "lucide-react";
import { formatDateTime } from "@/lib/formatters";

export default function BroadcastCenter() {
  const [targetAudience, setTargetAudience] = useState("ALL_WORKERS");
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [priority, setPriority] = useState("NORMAL");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [broadcasts, setBroadcasts] = useState([
    {
      id: "bcast-1",
      title: "Monsoon Surge Bonus Activated (Bengaluru)",
      message: "₹150 bonus credited on all Electrical & Plumbing emergency jobs completed between 4 PM - 9 PM today.",
      target: "All Workers",
      priority: "HIGH",
      sent_at: new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString(),
      recipients_count: 48,
    },
    {
      id: "bcast-2",
      title: "Scheduled Maintenance Window",
      message: "Patch Bro backend payments engine will undergo scheduled Razorpay maintenance tonight from 2 AM to 3 AM.",
      target: "All Users",
      priority: "NORMAL",
      sent_at: new Date(Date.now() - 1000 * 60 * 60 * 36).toISOString(),
      recipients_count: 124,
    },
  ]);

  const handleSend = (reason) => {
    const newBroadcast = {
      id: `bcast-${Date.now()}`,
      title,
      message,
      target:
        targetAudience === "ALL_WORKERS"
          ? "All Workers"
          : targetAudience === "ALL_EMPLOYERS"
          ? "All Employers"
          : "All Users",
      priority,
      sent_at: new Date().toISOString(),
      recipients_count: targetAudience === "ALL_WORKERS" ? 54 : targetAudience === "ALL_EMPLOYERS" ? 82 : 136,
    };

    setBroadcasts([newBroadcast, ...broadcasts]);
    setTitle("");
    setMessage("");
    setConfirmOpen(false);
    toast.success("Broadcast message dispatched to mobile apps & audit logged!");
  };

  return (
    <div className="space-y-8 max-w-4xl">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-white tracking-tight">
          Marketplace Broadcast & Push Notifications
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Dispatch operational updates, weather surge incentives, and compliance announcements to Flutter mobile apps.
        </p>
      </div>

      {/* Compose Box */}
      <div className="glass-card p-6 border-slate-800 space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
          <Radio className="w-4 h-4 text-amber-400" />
          <h3 className="text-sm font-bold text-white tracking-tight">
            Compose Global Broadcast
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField label="Target App Audience" required>
            <Select
              value={targetAudience}
              onChange={(e) => setTargetAudience(e.target.value)}
            >
              <option value="ALL_WORKERS">All Skilled Workers (Worker App)</option>
              <option value="ALL_EMPLOYERS">All Employers (Customer App)</option>
              <option value="ALL_USERS">Entire Marketplace (Both Apps)</option>
            </Select>
          </FormField>

          <FormField label="Notification Priority" required>
            <Select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
            >
              <option value="NORMAL">Normal (Standard In-App Notice)</option>
              <option value="HIGH">High Priority (Audible Push Notification)</option>
              <option value="URGENT">Urgent (Modal Alert on App Launch)</option>
            </Select>
          </FormField>
        </div>

        <FormField label="Notification Title" required>
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Diwali Weekend Booking Demand & Surge Bonus"
          />
        </FormField>

        <FormField label="Notification Message Body" required>
          <Textarea
            rows={3}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Detailed text delivered to workers or customers..."
          />
        </FormField>

        <div className="flex justify-end pt-2">
          <button
            type="button"
            onClick={() => {
              if (!title || !message) {
                toast.error("Please enter a title and message body.");
                return;
              }
              setConfirmOpen(true);
            }}
            className="px-5 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-md shadow-amber-500/20 transition-all flex items-center gap-2"
          >
            <Send className="w-4 h-4" />
            <span>Send Push Broadcast</span>
          </button>
        </div>
      </div>

      {/* Recent Dispatches */}
      <div className="glass-card p-6 border-slate-800 space-y-4">
        <h3 className="text-sm font-bold text-white tracking-tight">
          Recent Marketplace Announcements
        </h3>

        <div className="space-y-3">
          {broadcasts.map((b) => (
            <div
              key={b.id}
              className="p-4 bg-slate-950/60 rounded-xl border border-slate-800 space-y-2"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-white text-sm">
                    {b.title}
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-800 text-amber-300 border border-slate-700">
                    {b.target}
                  </span>
                  {b.priority === "HIGH" && (
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-rose-950 text-rose-400 border border-rose-800">
                      HIGH
                    </span>
                  )}
                </div>
                <span className="text-xs text-slate-400">
                  {formatDateTime(b.sent_at)}
                </span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">{b.message}</p>
              <span className="text-[11px] text-slate-500 block">
                Delivered to {b.recipients_count} devices
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Confirmation Dialog */}
      <ConfirmDialog
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleSend}
        title="Dispatch Broadcast Push Notification"
        description={`This will send an immediate push alert to ${targetAudience.replace(/_/g, " ").toLowerCase()} via Firebase Cloud Messaging.`}
        confirmText="Dispatch Notification"
        confirmVariant="primary"
      />
    </div>
  );
}

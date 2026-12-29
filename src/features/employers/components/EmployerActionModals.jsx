import React, { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Select } from "@/components/ui/Select";
import { AlertTriangle, Bell, ShieldAlert, Check } from "lucide-react";

export function SuspendEmployerModal({
  isOpen,
  onClose,
  employer,
  onConfirm,
  isSuspending,
}) {
  const [reason, setReason] = useState("");
  const isSuspended = employer?.status === "suspended";

  const handleAction = () => {
    onConfirm({
      status: isSuspended ? "active" : "suspended",
      reason: reason || (isSuspended ? "Re-activated by administrator" : "Administrative suspension"),
    });
    setReason("");
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isSuspended ? "Reactivate Employer Account" : "Suspend Employer Account"}
      size="md"
    >
      <div className="space-y-4 text-xs">
        <div className="flex items-start gap-3 p-3.5 rounded-xl bg-amber-950/20 border border-amber-900/40 text-amber-300">
          <AlertTriangle className="w-5 h-5 shrink-0 text-amber-400 mt-0.5" />
          <div className="space-y-1">
            <p className="font-semibold">
              {isSuspended
                ? "Restore employer marketplace booking access?"
                : "Are you sure you want to suspend this employer?"}
            </p>
            <p className="text-slate-400 text-[11px]">
              {isSuspended
                ? "The employer will once again be able to post new jobs and dispatch local skilled workers."
                : "The employer will be blocked from posting new job requests and existing unassigned dispatches will be paused."}
            </p>
          </div>
        </div>

        <div>
          <label className="block text-slate-300 font-semibold mb-1 text-[11px]">
            Administrative Justification <span className="text-rose-400">*</span>
          </label>
          <Textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder={
              isSuspended
                ? "State reason for reactivation (e.g., Payment cleared, dispute resolved)..."
                : "State reason for suspension (e.g., Fraudulent bookings, abusive behavior)..."
            }
            rows={3}
            className="w-full text-xs"
          />
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-800">
          <Button variant="outline" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant={isSuspended ? "primary" : "danger"}
            size="sm"
            onClick={handleAction}
            loading={isSuspending}
            disabled={!reason.trim()}
          >
            {isSuspended ? "Reactivate Employer" : "Confirm Suspension"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}

export function SendNotificationModal({
  isOpen,
  onClose,
  employer,
  onSend,
  isSending,
}) {
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [priority, setPriority] = useState("normal");

  const handleSend = () => {
    if (!title.trim() || !message.trim()) return;
    onSend({
      title,
      body: message,
      priority,
      sent_at: new Date().toISOString(),
    });
    setTitle("");
    setMessage("");
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Direct Push Notification — ${employer?.full_name || "Employer"}`}
      size="md"
    >
      <div className="space-y-4 text-xs">
        <div>
          <label className="block text-slate-300 font-semibold mb-1 text-[11px]">
            Notification Title <span className="text-rose-400">*</span>
          </label>
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Order Update, Urgent Account Alert..."
            className="w-full text-xs"
          />
        </div>

        <div>
          <label className="block text-slate-300 font-semibold mb-1 text-[11px]">
            Message Content <span className="text-rose-400">*</span>
          </label>
          <Textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Compose clear instructions or status update for the employer mobile app..."
            rows={4}
            className="w-full text-xs"
          />
        </div>

        <div>
          <label className="block text-slate-300 font-semibold mb-1 text-[11px]">
            Priority Level
          </label>
          <Select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            options={[
              { label: "Normal (Standard In-App Notification)", value: "normal" },
              { label: "High (Immediate Sound & Push Alert)", value: "high" },
              { label: "Critical (System Alert Banner)", value: "critical" },
            ]}
          />
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-800">
          <Button variant="outline" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={handleSend}
            loading={isSending}
            disabled={!title.trim() || !message.trim()}
            leftIcon={<Bell className="w-3.5 h-3.5" />}
          >
            Dispatch Push
          </Button>
        </div>
      </div>
    </Modal>
  );
}

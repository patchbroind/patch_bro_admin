import React, { useState } from "react";
import FormField from "@/components/form/FormField";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import Textarea from "@/components/ui/Textarea";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { Send } from "lucide-react";
import { toast } from "sonner";

export function BroadcastComposer({ onSend }) {
  const [targetAudience, setTargetAudience] = useState("ALL_WORKERS");
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [priority, setPriority] = useState("NORMAL");
  const [confirmOpen, setConfirmOpen] = useState(false);

  const handleSubmit = (reason) => {
    onSend(
      {
        title,
        message,
        target: targetAudience === "ALL_WORKERS" ? "All Workers" : targetAudience === "ALL_EMPLOYERS" ? "All Employers" : "All Users",
        priority,
      },
      reason
    );
    setTitle("");
    setMessage("");
    setConfirmOpen(false);
  };

  return (
    <div className="glass-card p-6 border-slate-800 space-y-4">
      <h3 className="text-sm font-bold text-white tracking-tight">Compose Push Announcement</h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <FormField label="Target App Audience" required>
          <Select value={targetAudience} onChange={(e) => setTargetAudience(e.target.value)}>
            <option value="ALL_WORKERS">All Skilled Workers (Worker App)</option>
            <option value="ALL_EMPLOYERS">All Employers (Customer App)</option>
            <option value="ALL_USERS">Entire Marketplace (Both Apps)</option>
          </Select>
        </FormField>

        <FormField label="Priority Level" required>
          <Select value={priority} onChange={(e) => setPriority(e.target.value)}>
            <option value="NORMAL">Normal In-App Notice</option>
            <option value="HIGH">High Priority (Audible Notification)</option>
            <option value="URGENT">Urgent Modal Popup</option>
          </Select>
        </FormField>
      </div>

      <FormField label="Title" required>
        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Surge Commission Incentive for Electricians"
        />
      </FormField>

      <FormField label="Message Body" required>
        <Textarea
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Detailed announcement text..."
        />
      </FormField>

      <div className="flex justify-end pt-2">
        <button
          type="button"
          onClick={() => {
            if (!title || !message) {
              toast.error("Please fill in title and message.");
              return;
            }
            setConfirmOpen(true);
          }}
          className="px-5 py-2.5 rounded-lg bg-brand-500 hover:bg-brand-400 text-slate-950 font-bold text-xs shadow-md shadow-brand-500/20 flex items-center gap-2"
        >
          <Send className="w-4 h-4" />
          <span>Dispatch Push Broadcast</span>
        </button>
      </div>

      <ConfirmDialog
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleSubmit}
        title="Dispatch Broadcast Push Notification"
        description="This will send an immediate notification to mobile devices via Firebase Cloud Messaging."
        confirmText="Confirm Dispatch"
        confirmVariant="primary"
      />
    </div>
  );
}
export default BroadcastComposer;

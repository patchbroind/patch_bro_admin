import React, { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Textarea";
import { Select } from "@/components/ui/Select";
import { ShieldCheck, ShieldAlert, CheckCircle, XCircle } from "lucide-react";

export function VerificationReviewModal({
  isOpen,
  onClose,
  verification,
  onConfirm,
  isSubmitting,
}) {
  const [decision, setDecision] = useState("approve"); // approve, reject
  const [rejectReason, setRejectReason] = useState("blurry");
  const [customNote, setCustomNote] = useState("");

  const presetReasons = [
    { label: "Document Image Blurry / Unreadable", value: "blurry" },
    { label: "Name or Date of Birth Mismatch with ID", value: "mismatch" },
    { label: "Expired Trade License / Certification", value: "expired" },
    { label: "Document Corners Cut Off / Incomplete", value: "incomplete" },
    { label: "Invalid or Unsupported ID Type", value: "invalid_type" },
    { label: "Custom Reason (specify below)", value: "custom" },
  ];

  const handleAction = () => {
    let finalReason = "KYC documents verified and approved";
    if (decision === "reject") {
      const selected = presetReasons.find((r) => r.value === rejectReason);
      finalReason = customNote.trim()
        ? `${selected?.label || "Rejected"}: ${customNote.trim()}`
        : selected?.label || "KYC verification documents rejected";
    }

    onConfirm({
      decision,
      reason: finalReason,
    });
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Review Credentials — ${verification?.worker_name || "Technician"}`}
      size="md"
    >
      <div className="space-y-4 text-xs">
        {/* Decision Toggle */}
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setDecision("approve")}
            className={`p-3 rounded-xl border flex items-center justify-center gap-2 font-bold transition-all ${
              decision === "approve"
                ? "bg-emerald-500/20 border-emerald-500 text-emerald-300 shadow-md shadow-emerald-500/10"
                : "bg-slate-950 border-slate-800 text-slate-400 hover:text-white"
            }`}
          >
            <CheckCircle className="w-4 h-4 text-emerald-400" />
            <span>Approve & Verify</span>
          </button>

          <button
            type="button"
            onClick={() => setDecision("reject")}
            className={`p-3 rounded-xl border flex items-center justify-center gap-2 font-bold transition-all ${
              decision === "reject"
                ? "bg-rose-500/20 border-rose-500 text-rose-300 shadow-md shadow-rose-500/10"
                : "bg-slate-950 border-slate-800 text-slate-400 hover:text-white"
            }`}
          >
            <XCircle className="w-4 h-4 text-rose-400" />
            <span>Reject Credentials</span>
          </button>
        </div>

        {decision === "reject" ? (
          <div className="space-y-3 p-3.5 rounded-xl bg-slate-950 border border-slate-800">
            <div>
              <label className="block text-slate-300 font-semibold mb-1 text-[11px]">
                Rejection Grounds
              </label>
              <Select
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                options={presetReasons}
              />
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1 text-[11px]">
                Additional Instructions for Worker Mobile App
              </label>
              <Textarea
                value={customNote}
                onChange={(e) => setCustomNote(e.target.value)}
                placeholder="Explain what the worker needs to re-upload..."
                rows={3}
                className="w-full text-xs"
              />
            </div>
          </div>
        ) : (
          <div className="p-3.5 rounded-xl bg-emerald-950/20 border border-emerald-900/40 text-emerald-300 space-y-1">
            <p className="font-semibold">Technician will be marked as KYC Verified</p>
            <p className="text-slate-400 text-[11px]">
              This will grant dispatch matching eligibility. The worker will receive an instant
              push notification welcoming them to the active skilled network.
            </p>
          </div>
        )}

        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-800">
          <Button variant="outline" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant={decision === "approve" ? "success" : "danger"}
            size="sm"
            onClick={handleAction}
            loading={isSubmitting}
          >
            {decision === "approve" ? "Confirm Approval" : "Confirm Rejection"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}

export default VerificationReviewModal;

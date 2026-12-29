import React, { useState } from "react";
import Modal from "./Modal";
import { AlertTriangle, ShieldCheck } from "lucide-react";

export default function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title = "Confirm Administrative Action",
  description,
  confirmText = "Confirm Action",
  confirmVariant = "danger", // danger, warning, primary
  requireReason = true,
  reasonPlaceholder = "Provide a detailed audit justification for this administrative action...",
  isLoading = false,
}) {
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");

  const handleConfirm = () => {
    if (requireReason && (!reason || reason.trim().length < 5)) {
      setError("An audit reason of at least 5 characters is required by compliance policy.");
      return;
    }
    setError("");
    onConfirm(reason.trim());
  };

  const handleClose = () => {
    setReason("");
    setError("");
    onClose();
  };

  const buttonClasses = {
    danger: "bg-rose-600 hover:bg-rose-500 text-white shadow-rose-900/30",
    warning: "bg-amber-600 hover:bg-amber-500 text-white shadow-amber-900/30",
    primary: "bg-brand-500 hover:bg-brand-400 text-slate-950 font-semibold shadow-amber-500/20",
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={title}
      maxWidth="max-w-lg"
      footer={
        <>
          <button
            type="button"
            onClick={handleClose}
            disabled={isLoading}
            className="px-4 py-2 rounded-lg text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={isLoading}
            className={`px-4 py-2 rounded-lg text-sm font-medium shadow-lg transition-all flex items-center gap-2 ${
              buttonClasses[confirmVariant] || buttonClasses.danger
            } disabled:opacity-50`}
          >
            {isLoading ? (
              <span className="inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
            ) : (
              <ShieldCheck className="w-4 h-4" />
            )}
            {confirmText}
          </button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="flex items-start gap-3 p-3.5 bg-slate-950/60 rounded-lg border border-slate-800">
          <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <p className="text-sm text-slate-300 leading-relaxed">{description}</p>
        </div>

        {requireReason && (
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
              Mandatory Audit Reason <span className="text-rose-400">*</span>
            </label>
            <textarea
              rows={3}
              value={reason}
              onChange={(e) => {
                setReason(e.target.value);
                if (error) setError("");
              }}
              placeholder={reasonPlaceholder}
              className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
            />
            {error ? (
              <p className="text-xs text-rose-400 font-medium">{error}</p>
            ) : (
              <p className="text-[11px] text-slate-400">
                This explanation will be permanently recorded in the immutable audit log.
              </p>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
}

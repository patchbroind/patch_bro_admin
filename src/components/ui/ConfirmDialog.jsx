import React, { useState, forwardRef } from "react";
import Modal from "./Modal";
import Button from "./Button";
import { AlertTriangle, ShieldCheck } from "lucide-react";
import { cn } from "./cn";

export const ConfirmDialog = forwardRef(
  (
    {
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
      className,
    },
    ref
  ) => {
    const [reason, setReason] = useState("");
    const [error, setError] = useState("");

    const handleConfirm = () => {
      if (requireReason && (!reason || reason.trim().length < 5)) {
        setError("An audit reason of at least 5 characters is required by compliance policy.");
        return;
      }
      setError("");
      onConfirm?.(reason.trim());
    };

    const handleClose = () => {
      setReason("");
      setError("");
      onClose?.();
    };

    return (
      <Modal
        ref={ref}
        isOpen={isOpen}
        onClose={handleClose}
        title={title}
        size="md"
        className={className}
        footer={
          <>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleClose}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              variant={confirmVariant}
              size="sm"
              onClick={handleConfirm}
              isLoading={isLoading}
              leftIcon={<ShieldCheck className="w-4 h-4" />}
            >
              {confirmText}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="flex items-start gap-3 p-3.5 bg-slate-950/60 rounded-xl border border-slate-800">
            <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <p className="text-xs text-slate-300 leading-relaxed">{description}</p>
          </div>

          {requireReason && (
            <div className="space-y-1.5">
              <label className="block text-[11px] font-semibold text-slate-300 uppercase tracking-wider">
                Mandatory Audit Justification <span className="text-rose-400">*</span>
              </label>
              <textarea
                rows={3}
                value={reason}
                onChange={(e) => {
                  setReason(e.target.value);
                  if (error) setError("");
                }}
                placeholder={reasonPlaceholder}
                className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 resize-y"
              />
              {error ? (
                <p className="text-xs text-rose-400 font-medium">{error}</p>
              ) : (
                <p className="text-[11px] text-slate-500">
                  This explanation will be recorded permanently in the immutable audit log.
                </p>
              )}
            </div>
          )}
        </div>
      </Modal>
    );
  }
);

ConfirmDialog.displayName = "ConfirmDialog";
export default ConfirmDialog;

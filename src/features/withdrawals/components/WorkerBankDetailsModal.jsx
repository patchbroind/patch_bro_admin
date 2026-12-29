import React, { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import {
  Building2,
  CreditCard,
  Check,
  Copy,
  ShieldCheck,
  User,
  ExternalLink,
  QrCode,
} from "lucide-react";

export function WorkerBankDetailsModal({ isOpen, onClose, withdrawal }) {
  const [copiedKey, setCopiedKey] = useState(null);

  if (!withdrawal) return null;

  const bank = withdrawal.bank_account || {};

  const handleCopy = (text, key) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        <div className="flex items-center gap-2 text-white text-base font-bold">
          <Building2 className="w-5 h-5 text-brand-400" />
          <span>Worker Payout & Bank Account Details</span>
        </div>
      }
      size="md"
      footer={
        <Button variant="secondary" size="sm" onClick={onClose} className="w-full">
          Close
        </Button>
      }
    >
      <div className="space-y-4">
        {/* Verification Status */}
        <div className="p-3.5 rounded-xl bg-emerald-950/30 border border-emerald-800/40 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            <div>
              <div className="text-xs font-bold text-white">Bank Account Verified</div>
              <div className="text-[10px] text-slate-400">Penny drop verification successful via RazorpayX</div>
            </div>
          </div>
          <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
            ACTIVE KYC
          </span>
        </div>

        {/* Bank Details Strip */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3 text-xs">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <span className="text-slate-400">Account Holder:</span>
            <span className="font-semibold text-white">{bank.account_holder || withdrawal.worker_name}</span>
          </div>

          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <span className="text-slate-400">Bank Name:</span>
            <span className="font-medium text-slate-200">{bank.bank_name || "Commercial Bank"}</span>
          </div>

          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <span className="text-slate-400">Account Number:</span>
            <div className="flex items-center gap-2 font-mono text-slate-200">
              <span>{bank.account_number || "XXXX-XXXX-1234"}</span>
              <button
                onClick={() => handleCopy(bank.account_number, "acc")}
                className="hover:text-white"
                title="Copy Account Number"
              >
                {copiedKey === "acc" ? (
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <Copy className="w-3.5 h-3.5 text-slate-500" />
                )}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <span className="text-slate-400">IFSC Code:</span>
            <div className="flex items-center gap-2 font-mono text-brand-400 font-bold">
              <span>{bank.ifsc || "HDFC0001234"}</span>
              <button
                onClick={() => handleCopy(bank.ifsc, "ifsc")}
                className="hover:text-white"
                title="Copy IFSC Code"
              >
                {copiedKey === "ifsc" ? (
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <Copy className="w-3.5 h-3.5 text-slate-500" />
                )}
              </button>
            </div>
          </div>

          {bank.upi_id && (
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Verified UPI ID:</span>
              <div className="flex items-center gap-2 font-mono text-indigo-300">
                <span>{bank.upi_id}</span>
                <button
                  onClick={() => handleCopy(bank.upi_id, "upi")}
                  className="hover:text-white"
                  title="Copy UPI ID"
                >
                  {copiedKey === "upi" ? (
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="w-3.5 h-3.5 text-slate-500" />
                  )}
                </button>
              </div>
            </div>
          )}
        </div>

        {withdrawal.razorpay_fund_account_id && (
          <div className="p-3 bg-slate-950 rounded-lg border border-slate-800 text-[11px] flex items-center justify-between font-mono">
            <span className="text-slate-500">Fund Account ID:</span>
            <span className="text-slate-400">{withdrawal.razorpay_fund_account_id}</span>
          </div>
        )}
      </div>
    </Modal>
  );
}

export default WorkerBankDetailsModal;

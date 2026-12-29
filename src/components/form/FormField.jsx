import React from "react";
import { cn } from "@/utils/cn";

export function FormField({ label, error, helper, required, children, className }) {
  return (
    <div className={cn("space-y-1.5", className)}>
      {label && (
        <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-300">
          {label} {required && <span className="text-rose-400">*</span>}
        </label>
      )}
      {children}
      {error && <p className="text-xs text-rose-400 font-medium">{error}</p>}
      {!error && helper && <p className="text-[11px] text-slate-500">{helper}</p>}
    </div>
  );
}
export default FormField;

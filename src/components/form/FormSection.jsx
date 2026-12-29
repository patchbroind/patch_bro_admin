import React from "react";
import { cn } from "@/utils/cn";

export function FormSection({ title, description, children, className }) {
  return (
    <div className={cn("glass-card p-6 border-slate-800 space-y-4", className)}>
      <div className="border-b border-slate-800/80 pb-3">
        <h3 className="text-sm font-bold text-white tracking-tight">{title}</h3>
        {description && <p className="text-xs text-slate-400 mt-0.5">{description}</p>}
      </div>
      <div className="space-y-4">{children}</div>
    </div>
  );
}
export default FormSection;

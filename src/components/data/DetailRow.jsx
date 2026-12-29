import React, { useState, forwardRef } from "react";
import { Copy, Check } from "lucide-react";
import { cn } from "../ui/cn";

export const DetailRow = forwardRef(
  (
    {
      label,
      value,
      icon: Icon,
      copyable = false,
      copyValue,
      badge,
      helpText,
      children,
      className,
      ...props
    },
    ref
  ) => {
    const [copied, setCopied] = useState(false);

    const handleCopy = () => {
      const textToCopy = copyValue || (typeof value === "string" ? value : String(value));
      navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    };

    return (
      <div
        ref={ref}
        className={cn(
          "flex items-start justify-between py-2.5 border-b border-slate-800/60 last:border-0 text-xs",
          className
        )}
        {...props}
      >
        <div className="flex items-center gap-2 text-slate-400 min-w-[120px] shrink-0">
          {Icon && <Icon className="w-3.5 h-3.5 text-slate-500" />}
          <span className="font-medium">{label}</span>
          {helpText && <span className="text-[10px] text-slate-500">({helpText})</span>}
        </div>

        <div className="flex items-center gap-2 text-right justify-end flex-1 pl-4">
          {children ? (
            children
          ) : (
            <span className="text-slate-200 font-semibold break-all">
              {value ?? "—"}
            </span>
          )}

          {badge && <div className="shrink-0">{badge}</div>}

          {copyable && value && (
            <button
              type="button"
              onClick={handleCopy}
              className="p-1 rounded text-slate-500 hover:text-white hover:bg-slate-800 transition-colors shrink-0 focus:outline-none"
              aria-label="Copy value"
            >
              {copied ? (
                <Check className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
            </button>
          )}
        </div>
      </div>
    );
  }
);

DetailRow.displayName = "DetailRow";
export default DetailRow;

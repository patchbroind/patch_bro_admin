import React, { forwardRef } from "react";
import { cn } from "./cn";
import { AlertCircle, CheckCircle2, AlertTriangle, Info, X } from "lucide-react";

export const Alert = forwardRef(
  (
    {
      variant = "info", // info, success, warning, danger
      title,
      children,
      onClose,
      action,
      className,
      ...props
    },
    ref
  ) => {
    const variantMap = {
      info: {
        bg: "bg-blue-950/40 border-blue-800/80 text-blue-200",
        icon: Info,
        iconColor: "text-blue-400",
      },
      success: {
        bg: "bg-emerald-950/40 border-emerald-800/80 text-emerald-200",
        icon: CheckCircle2,
        iconColor: "text-emerald-400",
      },
      warning: {
        bg: "bg-amber-950/40 border-amber-800/80 text-amber-200",
        icon: AlertTriangle,
        iconColor: "text-amber-400",
      },
      danger: {
        bg: "bg-rose-950/40 border-rose-800/80 text-rose-200",
        icon: AlertCircle,
        iconColor: "text-rose-400",
      },
    };

    const config = variantMap[variant] || variantMap.info;
    const Icon = config.icon;

    return (
      <div
        ref={ref}
        role="alert"
        className={cn(
          "p-4 rounded-xl border flex items-start gap-3 relative text-xs shadow-sm",
          config.bg,
          className
        )}
        {...props}
      >
        <Icon className={cn("w-4 h-4 shrink-0 mt-0.5", config.iconColor)} />
        <div className="flex-1 min-w-0 space-y-1">
          {title && <p className="font-bold text-white tracking-tight">{title}</p>}
          {children && <div className="leading-relaxed opacity-95">{children}</div>}
          {action && <div className="pt-2">{action}</div>}
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Dismiss alert"
            className="p-1 rounded-lg hover:bg-black/20 text-slate-400 hover:text-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-500 shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    );
  }
);

Alert.displayName = "Alert";
export default Alert;

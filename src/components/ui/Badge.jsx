import React, { forwardRef } from "react";
import { cn } from "./cn";

export const Badge = forwardRef(
  (
    {
      children,
      variant = "default", // default, primary, secondary, success, warning, danger, info, purple, outline
      size = "md", // xs, sm, md, lg
      dot = false,
      pulse = false,
      className,
      ...props
    },
    ref
  ) => {
    const sizeStyles = {
      xs: "px-1.5 py-0.2 text-[9px]",
      sm: "px-2 py-0.5 text-[10px]",
      md: "px-2.5 py-0.5 text-xs",
      lg: "px-3 py-1 text-xs font-semibold",
    };

    const variantStyles = {
      default: "bg-slate-800 text-slate-200 border-slate-700/80",
      primary: "bg-brand-500/10 text-brand-300 border-brand-500/30",
      secondary: "bg-slate-800/80 text-slate-300 border-slate-700/80",
      success: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30",
      warning: "bg-amber-500/10 text-amber-400 border-amber-500/30",
      danger: "bg-rose-500/10 text-rose-400 border-rose-500/30",
      info: "bg-blue-500/10 text-blue-400 border-blue-500/30",
      purple: "bg-purple-500/10 text-purple-400 border-purple-500/30",
      outline: "bg-transparent text-slate-300 border-slate-700",
    };

    return (
      <span
        ref={ref}
        className={cn(
          "inline-flex items-center gap-1.5 font-medium rounded-full border shadow-sm select-none tracking-wide",
          sizeStyles[size],
          variantStyles[variant],
          className
        )}
        {...props}
      >
        {dot && (
          <span className="relative flex h-1.5 w-1.5">
            {pulse && (
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-current opacity-75" />
            )}
            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-current opacity-90" />
          </span>
        )}
        {children}
      </span>
    );
  }
);

Badge.displayName = "Badge";
export default Badge;

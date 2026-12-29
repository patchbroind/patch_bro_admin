import React from "react";
import { cn } from "./cn";

export const Button = React.forwardRef(
  (
    {
      children,
      className,
      variant = "primary", // primary, secondary, danger, warning, success, outline, ghost
      size = "md", // xs, sm, md, lg
      isLoading = false,
      disabled = false,
      leftIcon,
      rightIcon,
      type = "button",
      ...props
    },
    ref
  ) => {
    const baseStyles =
      "inline-flex items-center justify-center font-medium rounded-lg transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 disabled:opacity-50 disabled:cursor-not-allowed select-none active:scale-[0.98]";

    const variantStyles = {
      primary:
        "bg-brand-500 hover:bg-brand-400 active:bg-brand-600 text-slate-950 font-bold shadow-md shadow-brand-500/20 focus-visible:ring-brand-500",
      secondary:
        "bg-slate-800 hover:bg-slate-700 active:bg-slate-800 text-slate-100 border border-slate-700/80 focus-visible:ring-slate-500 shadow-sm",
      danger:
        "bg-rose-600 hover:bg-rose-500 active:bg-rose-700 text-white font-semibold shadow-md shadow-rose-600/20 focus-visible:ring-rose-500",
      warning:
        "bg-amber-600 hover:bg-amber-500 active:bg-amber-700 text-white font-semibold shadow-md shadow-amber-600/20 focus-visible:ring-amber-500",
      success:
        "bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 text-white font-semibold shadow-md shadow-emerald-600/20 focus-visible:ring-emerald-500",
      outline:
        "bg-transparent hover:bg-slate-800/80 text-slate-300 hover:text-white border border-slate-700 focus-visible:ring-slate-500",
      ghost:
        "bg-transparent hover:bg-slate-800 text-slate-400 hover:text-slate-100 focus-visible:ring-slate-500",
    };

    const sizeStyles = {
      xs: "px-2 py-1 text-[11px] gap-1 rounded",
      sm: "px-3 py-1.5 text-xs gap-1.5",
      md: "px-4 py-2 text-xs font-semibold gap-2",
      lg: "px-5 py-2.5 text-sm font-semibold gap-2.5",
    };

    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || isLoading}
        className={cn(baseStyles, variantStyles[variant], sizeStyles[size], className)}
        {...props}
      >
        {isLoading && (
          <svg
            className="animate-spin -ml-0.5 mr-1.5 h-3.5 w-3.5 text-current"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
        )}
        {!isLoading && leftIcon && <span className="shrink-0">{leftIcon}</span>}
        <span>{children}</span>
        {!isLoading && rightIcon && <span className="shrink-0">{rightIcon}</span>}
      </button>
    );
  }
);

Button.displayName = "Button";
export default Button;

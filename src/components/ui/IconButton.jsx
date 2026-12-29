import React from "react";
import { cn } from "./cn";

export const IconButton = React.forwardRef(
  (
    {
      icon,
      className,
      variant = "ghost", // primary, secondary, outline, ghost, danger
      size = "md", // xs, sm, md, lg
      isLoading = false,
      disabled = false,
      "aria-label": ariaLabel,
      type = "button",
      ...props
    },
    ref
  ) => {
    const baseStyles =
      "inline-flex items-center justify-center rounded-lg transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 disabled:opacity-50 disabled:cursor-not-allowed select-none active:scale-95";

    const variantStyles = {
      primary:
        "bg-brand-500 hover:bg-brand-400 active:bg-brand-600 text-slate-950 shadow-md shadow-brand-500/20 focus-visible:ring-brand-500",
      secondary:
        "bg-slate-800 hover:bg-slate-700 active:bg-slate-800 text-slate-200 border border-slate-700/80 focus-visible:ring-slate-500",
      outline:
        "bg-transparent hover:bg-slate-800/80 text-slate-400 hover:text-slate-100 border border-slate-700/80 focus-visible:ring-slate-500",
      ghost:
        "bg-transparent hover:bg-slate-800 text-slate-400 hover:text-slate-100 focus-visible:ring-slate-500",
      danger:
        "bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 hover:text-rose-300 border border-rose-500/20 focus-visible:ring-rose-500",
    };

    const sizeStyles = {
      xs: "w-6 h-6 p-1 text-xs",
      sm: "w-8 h-8 p-1.5 text-sm",
      md: "w-9 h-9 p-2 text-base",
      lg: "w-11 h-11 p-2.5 text-lg",
    };

    return (
      <button
        ref={ref}
        type={type}
        aria-label={ariaLabel}
        disabled={disabled || isLoading}
        className={cn(baseStyles, variantStyles[variant], sizeStyles[size], className)}
        {...props}
      >
        {isLoading ? (
          <svg
            className="animate-spin h-4 w-4 text-current"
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
        ) : (
          icon
        )}
      </button>
    );
  }
);

IconButton.displayName = "IconButton";
export default IconButton;

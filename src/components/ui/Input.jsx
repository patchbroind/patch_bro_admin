import React from "react";
import { cn } from "./cn";

export const Input = React.forwardRef(
  (
    {
      className,
      type = "text",
      size = "md", // sm, md, lg
      variant = "default", // default, filled, error
      error,
      leftIcon,
      rightIcon,
      disabled = false,
      ...props
    },
    ref
  ) => {
    const sizeStyles = {
      sm: "h-8 px-2.5 text-xs",
      md: "h-9 px-3 text-xs",
      lg: "h-11 px-4 text-sm",
    };

    const variantStyles = {
      default:
        "bg-slate-900/90 border-slate-800 text-slate-100 placeholder:text-slate-500 focus:border-brand-500 focus:ring-brand-500/20",
      filled:
        "bg-slate-950 border-slate-800/80 text-slate-100 placeholder:text-slate-500 focus:border-brand-500 focus:ring-brand-500/20",
      error:
        "bg-slate-900/90 border-rose-500/80 text-slate-100 placeholder:text-slate-500 focus:border-rose-500 focus:ring-rose-500/20",
    };

    const activeVariant = error ? "error" : variant;

    return (
      <div className="relative w-full">
        {leftIcon && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
            {leftIcon}
          </div>
        )}
        <input
          ref={ref}
          type={type}
          disabled={disabled}
          className={cn(
            "w-full rounded-lg border transition-all duration-150 outline-none focus:ring-2 disabled:opacity-50 disabled:cursor-not-allowed",
            sizeStyles[size],
            variantStyles[activeVariant],
            leftIcon && "pl-9",
            rightIcon && "pr-9",
            className
          )}
          {...props}
        />
        {rightIcon && (
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-500">
            {rightIcon}
          </div>
        )}
        {error && typeof error === "string" && (
          <p className="mt-1 text-[11px] font-medium text-rose-400">{error}</p>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";
export default Input;

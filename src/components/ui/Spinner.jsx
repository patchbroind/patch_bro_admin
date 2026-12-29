import React, { forwardRef } from "react";
import { cn } from "./cn";

export const Spinner = forwardRef(
  (
    {
      size = "md", // xs, sm, md, lg, xl
      variant = "brand", // brand, white, slate
      className,
      ...props
    },
    ref
  ) => {
    const sizeClasses = {
      xs: "w-3 h-3 border",
      sm: "w-4 h-4 border-2",
      md: "w-5 h-5 border-2",
      lg: "w-8 h-8 border-3",
      xl: "w-12 h-12 border-4",
    };

    const variantClasses = {
      brand: "border-brand-500 border-t-transparent",
      white: "border-white border-t-transparent",
      slate: "border-slate-400 border-t-transparent",
    };

    return (
      <div
        ref={ref}
        role="status"
        aria-label="Loading..."
        className={cn(
          "rounded-full animate-spin inline-block shrink-0",
          sizeClasses[size],
          variantClasses[variant],
          className
        )}
        {...props}
      >
        <span className="sr-only">Loading...</span>
      </div>
    );
  }
);

Spinner.displayName = "Spinner";
export default Spinner;

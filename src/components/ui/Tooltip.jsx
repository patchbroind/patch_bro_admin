import React, { useState, forwardRef, useId } from "react";
import { cn } from "./cn";

export const Tooltip = forwardRef(
  (
    {
      text,
      children,
      position = "top", // top, bottom, left, right
      className,
      ...props
    },
    ref
  ) => {
    const [visible, setVisible] = useState(false);
    const tooltipId = useId();

    const positionClasses = {
      top: "bottom-full left-1/2 -translate-x-1/2 mb-1.5",
      bottom: "top-full left-1/2 -translate-x-1/2 mt-1.5",
      left: "right-full top-1/2 -translate-y-1/2 mr-1.5",
      right: "left-full top-1/2 -translate-y-1/2 ml-1.5",
    };

    return (
      <div
        ref={ref}
        className={cn("relative inline-flex", className)}
        onMouseEnter={() => setVisible(true)}
        onMouseLeave={() => setVisible(false)}
        onFocus={() => setVisible(true)}
        onBlur={() => setVisible(false)}
        aria-describedby={visible ? tooltipId : undefined}
        {...props}
      >
        {children}
        {visible && text && (
          <div
            id={tooltipId}
            role="tooltip"
            className={cn(
              "absolute z-50 px-2 py-1 bg-slate-900 text-[11px] text-slate-100 rounded-md border border-slate-700/80 shadow-xl whitespace-nowrap pointer-events-none transition-opacity duration-150 font-medium animate-in fade-in-0 zoom-in-95",
              positionClasses[position]
            )}
          >
            {text}
          </div>
        )}
      </div>
    );
  }
);

Tooltip.displayName = "Tooltip";
export default Tooltip;

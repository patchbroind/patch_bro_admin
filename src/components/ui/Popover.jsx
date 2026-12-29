import React, { useState, useRef, useEffect, forwardRef } from "react";
import { cn } from "./cn";

export const Popover = forwardRef(
  (
    {
      trigger,
      content,
      align = "start", // start, center, end
      position = "bottom", // top, bottom, left, right
      className,
      ...props
    },
    ref
  ) => {
    const [isOpen, setIsOpen] = useState(false);
    const containerRef = useRef(null);

    useEffect(() => {
      const handleClickOutside = (e) => {
        if (containerRef.current && !containerRef.current.contains(e.target)) {
          setIsOpen(false);
        }
      };
      const handleKeyDown = (e) => {
        if (e.key === "Escape" && isOpen) {
          setIsOpen(false);
        }
      };
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleKeyDown);
      return () => {
        document.removeEventListener("mousedown", handleClickOutside);
        document.removeEventListener("keydown", handleKeyDown);
      };
    }, [isOpen]);

    const positionStyles = {
      bottom: "top-full mt-2",
      top: "bottom-full mb-2",
      left: "right-full mr-2 top-0",
      right: "left-full ml-2 top-0",
    };

    const alignStyles = {
      start: "left-0",
      center: "left-1/2 -translate-x-1/2",
      end: "right-0",
    };

    return (
      <div
        ref={(node) => {
          containerRef.current = node;
          if (typeof ref === "function") ref(node);
          else if (ref) ref.current = node;
        }}
        className="relative inline-block"
        {...props}
      >
        <div
          onClick={() => setIsOpen(!isOpen)}
          aria-haspopup="dialog"
          aria-expanded={isOpen}
          className="cursor-pointer"
        >
          {trigger}
        </div>

        {isOpen && (
          <div
            role="dialog"
            className={cn(
              "absolute z-50 rounded-xl border border-slate-800 bg-slate-900 shadow-2xl p-4 animate-in fade-in-0 zoom-in-95",
              positionStyles[position],
              (position === "top" || position === "bottom") && alignStyles[align],
              className
            )}
          >
            {typeof content === "function" ? content({ close: () => setIsOpen(false) }) : content}
          </div>
        )}
      </div>
    );
  }
);

Popover.displayName = "Popover";
export default Popover;

import React, { useState, useRef, useEffect, forwardRef } from "react";
import { cn } from "./cn";

export const Dropdown = forwardRef(
  (
    {
      trigger,
      items = [], // [{ label, icon, onClick, danger, disabled, divider, header }]
      align = "right", // left, right
      size = "md", // sm, md, lg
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

    const sizeStyles = {
      sm: "w-40",
      md: "w-52",
      lg: "w-64",
    };

    return (
      <div
        ref={(node) => {
          containerRef.current = node;
          if (typeof ref === "function") ref(node);
          else if (ref) ref.current = node;
        }}
        className={cn("relative inline-block text-left", className)}
        {...props}
      >
        <div
          onClick={() => setIsOpen(!isOpen)}
          aria-haspopup="true"
          aria-expanded={isOpen}
          className="cursor-pointer"
        >
          {trigger}
        </div>

        {isOpen && (
          <div
            role="menu"
            className={cn(
              "absolute z-50 mt-1.5 rounded-xl bg-slate-900 border border-slate-800 shadow-2xl py-1 focus:outline-none animate-in fade-in-0 zoom-in-95",
              align === "right" ? "right-0" : "left-0",
              sizeStyles[size]
            )}
          >
            {items.map((item, idx) => {
              if (item.divider) {
                return <div key={idx} className="my-1 border-t border-slate-800/80" />;
              }
              if (item.header) {
                return (
                  <div
                    key={idx}
                    className="px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500"
                  >
                    {item.header}
                  </div>
                );
              }

              return (
                <button
                  key={idx}
                  type="button"
                  role="menuitem"
                  disabled={item.disabled}
                  onClick={() => {
                    if (!item.disabled) {
                      item.onClick?.();
                      setIsOpen(false);
                    }
                  }}
                  className={cn(
                    "w-full px-3.5 py-2 text-xs text-left flex items-center gap-2.5 transition-colors focus:outline-none disabled:opacity-40 disabled:cursor-not-allowed",
                    item.danger
                      ? "text-rose-400 hover:bg-rose-950/40 hover:text-rose-300 focus:bg-rose-950/40"
                      : "text-slate-300 hover:text-white hover:bg-slate-800/80 focus:bg-slate-800/80"
                  )}
                >
                  {item.icon && <span className="w-4 h-4 shrink-0">{item.icon}</span>}
                  <span className="flex-1 truncate">{item.label}</span>
                  {item.badge && (
                    <span className="px-1.5 py-0.5 text-[10px] rounded font-bold bg-slate-800 text-slate-400">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>
    );
  }
);

Dropdown.displayName = "Dropdown";
export default Dropdown;

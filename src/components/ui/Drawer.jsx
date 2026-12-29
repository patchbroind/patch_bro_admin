import React, { useEffect, forwardRef } from "react";
import { X } from "lucide-react";
import { cn } from "./cn";

export const Drawer = forwardRef(
  (
    {
      isOpen,
      onClose,
      title,
      subtitle,
      children,
      footer,
      size = "md", // sm, md, lg, xl, full
      position = "right", // right, left
      className,
      ...props
    },
    ref
  ) => {
    useEffect(() => {
      const handleKeyDown = (e) => {
        if (e.key === "Escape" && isOpen) onClose?.();
      };
      window.addEventListener("keydown", handleKeyDown);
      if (isOpen) document.body.style.overflow = "hidden";
      return () => {
        window.removeEventListener("keydown", handleKeyDown);
        document.body.style.overflow = "unset";
      };
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    const sizeStyles = {
      sm: "max-w-sm",
      md: "max-w-md",
      lg: "max-w-xl",
      xl: "max-w-3xl",
      full: "max-w-5xl",
    };

    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? "drawer-title" : undefined}
        className="fixed inset-0 z-50 overflow-hidden"
      >
        <div
          className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm transition-opacity"
          onClick={onClose}
          aria-hidden="true"
        />
        <div
          className={cn(
            "fixed inset-y-0 flex max-w-full",
            position === "right" ? "right-0 pl-10" : "left-0 pr-10"
          )}
        >
          <div
            ref={ref}
            className={cn(
              "w-screen bg-slate-900 border-slate-800 shadow-2xl flex flex-col justify-between overflow-hidden animate-in duration-200",
              position === "right" ? "border-l slide-in-from-right" : "border-r slide-in-from-left",
              sizeStyles[size],
              className
            )}
            {...props}
          >
            {/* Header */}
            <div className="px-6 py-4 border-b border-slate-800/80 flex items-center justify-between bg-slate-950/40">
              <div>
                {title && (
                  <h3 id="drawer-title" className="text-base font-bold text-white tracking-tight">
                    {title}
                  </h3>
                )}
                {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-500"
                aria-label="Close drawer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 p-6 overflow-y-auto">{children}</div>

            {/* Footer */}
            {footer && (
              <div className="px-6 py-3.5 bg-slate-950/60 border-t border-slate-800/80 flex items-center justify-end gap-2.5">
                {footer}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }
);

Drawer.displayName = "Drawer";
export default Drawer;

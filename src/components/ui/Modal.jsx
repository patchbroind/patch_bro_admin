import React, { useEffect, forwardRef } from "react";
import { X } from "lucide-react";
import { cn } from "./cn";

export const Modal = forwardRef(
  (
    {
      isOpen,
      onClose,
      title,
      subtitle,
      children,
      footer,
      size = "md", // sm, md, lg, xl, full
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
      if (isOpen) {
        document.body.style.overflow = "hidden";
      }
      return () => {
        window.removeEventListener("keydown", handleKeyDown);
        document.body.style.overflow = "unset";
      };
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    const sizeStyles = {
      sm: "max-w-md",
      md: "max-w-xl",
      lg: "max-w-2xl",
      xl: "max-w-4xl",
      full: "max-w-6xl",
    };

    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? "modal-title" : undefined}
        className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto"
      >
        <div
          className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm transition-opacity"
          onClick={onClose}
          aria-hidden="true"
        />
        <div
          ref={ref}
          className={cn(
            "relative w-full rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl z-10 my-8 overflow-hidden transition-all transform animate-in fade-in-0 zoom-in-95",
            sizeStyles[size],
            className
          )}
          {...props}
        >
          {(title || subtitle) && (
            <div className="px-6 py-4 border-b border-slate-800/80 flex items-center justify-between bg-slate-950/40">
              <div>
                {title && (
                  <h3 id="modal-title" className="text-base font-bold text-white tracking-tight">
                    {title}
                  </h3>
                )}
                {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-500"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}
          <div className="p-6 max-h-[75vh] overflow-y-auto">{children}</div>
          {footer && (
            <div className="px-6 py-3.5 bg-slate-950/60 border-t border-slate-800/80 flex items-center justify-end gap-2.5">
              {footer}
            </div>
          )}
        </div>
      </div>
    );
  }
);

Modal.displayName = "Modal";
export default Modal;

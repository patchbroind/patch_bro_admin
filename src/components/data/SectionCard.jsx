import React, { useState, forwardRef } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "../ui/cn";

export const SectionCard = forwardRef(
  (
    {
      title,
      subtitle,
      icon: Icon,
      actions,
      collapsible = false,
      defaultOpen = true,
      children,
      className,
      ...props
    },
    ref
  ) => {
    const [isOpen, setIsOpen] = useState(defaultOpen);

    return (
      <div
        ref={ref}
        className={cn(
          "rounded-xl border border-slate-800 bg-slate-900/90 shadow-xl overflow-hidden transition-all duration-200",
          className
        )}
        {...props}
      >
        <div className="px-5 py-3.5 border-b border-slate-800/80 bg-slate-950/40 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            {Icon && <Icon className="w-4 h-4 text-brand-400 shrink-0" />}
            <div>
              {title && <h3 className="text-xs font-bold text-white tracking-tight uppercase">{title}</h3>}
              {subtitle && <p className="text-[11px] text-slate-400 mt-0.5">{subtitle}</p>}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {actions && <div>{actions}</div>}
            {collapsible && (
              <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                aria-label={isOpen ? "Collapse section" : "Expand section"}
              >
                <ChevronDown
                  className={cn(
                    "w-4 h-4 text-slate-400 transition-transform duration-200",
                    !isOpen && "-rotate-90"
                  )}
                />
              </button>
            )}
          </div>
        </div>

        {isOpen && <div className="p-5">{children}</div>}
      </div>
    );
  }
);

SectionCard.displayName = "SectionCard";
export default SectionCard;

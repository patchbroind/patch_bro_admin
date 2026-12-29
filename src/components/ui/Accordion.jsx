import React, { useState, forwardRef } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "./cn";

export const Accordion = forwardRef(
  (
    {
      items = [], // [{ id, title, content, icon, defaultOpen }]
      allowMultiple = false,
      className,
      ...props
    },
    ref
  ) => {
    const [openItems, setOpenItems] = useState(() => {
      const initial = [];
      items.forEach((item) => {
        if (item.defaultOpen) initial.push(item.id);
      });
      return initial;
    });

    const toggleItem = (id) => {
      if (allowMultiple) {
        setOpenItems((prev) =>
          prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
        );
      } else {
        setOpenItems((prev) => (prev.includes(id) ? [] : [id]));
      }
    };

    return (
      <div ref={ref} className={cn("space-y-2 w-full", className)} {...props}>
        {items.map((item) => {
          const isOpen = openItems.includes(item.id);

          return (
            <div
              key={item.id}
              className="rounded-xl border border-slate-800 bg-slate-900/60 overflow-hidden transition-all duration-150"
            >
              <button
                type="button"
                onClick={() => toggleItem(item.id)}
                aria-expanded={isOpen}
                className="w-full px-4 py-3 flex items-center justify-between text-left text-xs font-semibold text-slate-200 hover:text-white hover:bg-slate-800/40 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/50"
              >
                <div className="flex items-center gap-2.5">
                  {item.icon && <span className="text-slate-400 shrink-0">{item.icon}</span>}
                  <span>{item.title}</span>
                </div>
                <ChevronDown
                  className={cn(
                    "w-4 h-4 text-slate-500 transition-transform duration-200 shrink-0",
                    isOpen && "rotate-180 text-brand-400"
                  )}
                />
              </button>
              {isOpen && (
                <div className="px-4 pb-4 pt-1 text-xs text-slate-400 leading-relaxed border-t border-slate-800/40 animate-in fade-in-0 slide-in-from-top-1">
                  {item.content}
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  }
);

Accordion.displayName = "Accordion";
export default Accordion;

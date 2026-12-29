import React, { useState, useRef, useEffect } from "react";
import { cn } from "./cn";
import { ChevronDown, X, Check, Search } from "lucide-react";

export const MultiSelect = React.forwardRef(
  (
    {
      options = [],
      value = [],
      onChange,
      placeholder = "Select multiple...",
      className,
      disabled = false,
      error,
      size = "md",
      ...props
    },
    ref
  ) => {
    const [isOpen, setIsOpen] = useState(false);
    const [search, setSearch] = useState("");
    const containerRef = useRef(null);

    useEffect(() => {
      const handleClickOutside = (e) => {
        if (containerRef.current && !containerRef.current.contains(e.target)) {
          setIsOpen(false);
        }
      };
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const filteredOptions = options.filter((opt) => {
      const label = String(opt.label ?? opt.name ?? opt).toLowerCase();
      return label.includes(search.toLowerCase());
    });

    const toggleOption = (optValue) => {
      if (value.includes(optValue)) {
        onChange?.(value.filter((v) => v !== optValue));
      } else {
        onChange?.([...value, optValue]);
      }
    };

    const removeValue = (e, valToRemove) => {
      e.stopPropagation();
      onChange?.(value.filter((v) => v !== valToRemove));
    };

    const getOptionLabel = (val) => {
      const opt = options.find((o) => (o.value ?? o.id ?? o) === val);
      return opt ? opt.label ?? opt.name ?? opt : val;
    };

    return (
      <div ref={containerRef} className="relative w-full">
        <div
          ref={ref}
          tabIndex={disabled ? -1 : 0}
          onClick={() => !disabled && setIsOpen(!isOpen)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              setIsOpen(!isOpen);
            } else if (e.key === "Escape") {
              setIsOpen(false);
            }
          }}
          className={cn(
            "min-h-[38px] w-full rounded-lg border bg-slate-900/90 text-slate-100 px-3 py-1.5 flex flex-wrap items-center gap-1.5 cursor-pointer outline-none transition-all duration-150 focus:ring-2",
            error
              ? "border-rose-500/80 focus:ring-rose-500/20"
              : "border-slate-800 focus:border-brand-500 focus:ring-brand-500/20",
            disabled && "opacity-50 cursor-not-allowed",
            className
          )}
          {...props}
        >
          {value.length === 0 ? (
            <span className="text-xs text-slate-500 select-none">{placeholder}</span>
          ) : (
            value.map((val) => (
              <span
                key={val}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-brand-500/10 border border-brand-500/30 text-brand-400 text-xs font-medium"
              >
                {getOptionLabel(val)}
                {!disabled && (
                  <button
                    type="button"
                    onClick={(e) => removeValue(e, val)}
                    className="hover:text-brand-200 focus:outline-none"
                    aria-label={`Remove ${getOptionLabel(val)}`}
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </span>
            ))
          )}
          <div className="ml-auto pl-2 flex items-center text-slate-400 pointer-events-none">
            <ChevronDown className={cn("w-4 h-4 transition-transform", isOpen && "rotate-180")} />
          </div>
        </div>

        {/* Dropdown Menu */}
        {isOpen && (
          <div className="absolute z-50 mt-1 w-full rounded-lg border border-slate-800 bg-slate-900 shadow-xl shadow-black/50 p-2 space-y-1">
            <div className="relative mb-2">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter options..."
                className="w-full bg-slate-950 border border-slate-800 rounded pl-8 pr-2 py-1 text-xs text-slate-100 placeholder:text-slate-500 outline-none focus:border-brand-500"
                onClick={(e) => e.stopPropagation()}
              />
            </div>
            <div className="max-h-48 overflow-y-auto space-y-0.5">
              {filteredOptions.length === 0 ? (
                <div className="p-2 text-center text-xs text-slate-500">No options found</div>
              ) : (
                filteredOptions.map((opt) => {
                  const optVal = opt.value ?? opt.id ?? opt;
                  const isSelected = value.includes(optVal);
                  return (
                    <div
                      key={optVal}
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleOption(optVal);
                      }}
                      className={cn(
                        "flex items-center justify-between px-2.5 py-1.5 rounded cursor-pointer text-xs transition-colors",
                        isSelected
                          ? "bg-brand-500/20 text-brand-300 font-medium"
                          : "text-slate-300 hover:bg-slate-800 hover:text-white"
                      )}
                    >
                      <span>{opt.label ?? opt.name ?? opt}</span>
                      {isSelected && <Check className="w-3.5 h-3.5 text-brand-400" />}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {error && typeof error === "string" && (
          <p className="mt-1 text-[11px] font-medium text-rose-400">{error}</p>
        )}
      </div>
    );
  }
);

MultiSelect.displayName = "MultiSelect";
export default MultiSelect;

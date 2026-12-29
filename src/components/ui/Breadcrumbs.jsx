import React, { forwardRef } from "react";
import { Link } from "react-router-dom";
import { ChevronRight, Home } from "lucide-react";
import { cn } from "./cn";

export const Breadcrumbs = forwardRef(
  ({ items = [], homeHref = "/", className, ...props }, ref) => {
    return (
      <nav
        ref={ref}
        aria-label="Breadcrumb"
        className={cn("flex items-center gap-1.5 text-xs text-slate-400 select-none", className)}
        {...props}
      >
        <Link
          to={homeHref}
          className="hover:text-white transition-colors flex items-center gap-1 p-0.5 rounded focus:outline-none focus-visible:ring-1 focus-visible:ring-brand-500"
          aria-label="Home"
        >
          <Home className="w-3.5 h-3.5 text-slate-400 hover:text-brand-400 transition-colors" />
        </Link>
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;

          return (
            <React.Fragment key={idx}>
              <ChevronRight className="w-3 h-3 text-slate-600 shrink-0" aria-hidden="true" />
              {item.to && !isLast ? (
                <Link
                  to={item.to}
                  className="hover:text-white hover:underline transition-colors truncate max-w-[150px] p-0.5 rounded focus:outline-none focus-visible:ring-1 focus-visible:ring-brand-500"
                >
                  {item.label}
                </Link>
              ) : (
                <span
                  aria-current={isLast ? "page" : undefined}
                  className="text-slate-200 font-semibold truncate max-w-[200px]"
                >
                  {item.label}
                </span>
              )}
            </React.Fragment>
          );
        })}
      </nav>
    );
  }
);

Breadcrumbs.displayName = "Breadcrumbs";
export default Breadcrumbs;

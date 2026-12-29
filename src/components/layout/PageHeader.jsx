import React from "react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { cn } from "@/utils/cn";

export function PageHeader({
  title,
  subtitle,
  description,
  breadcrumbs,
  action,
  actions,
  badge,
  className,
  children,
}) {
  const subText = subtitle || description;
  const actionSlot = action || actions || children;

  return (
    <div className={cn("space-y-3 mb-6 select-none", className)}>
      {breadcrumbs && (
        <div className="mb-1">
          {Array.isArray(breadcrumbs) ? (
            <Breadcrumbs items={breadcrumbs} />
          ) : (
            breadcrumbs
          )}
        </div>
      )}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              {title}
            </h1>
            {badge && <div className="inline-flex items-center">{badge}</div>}
          </div>
          {subText && (
            <p className="text-xs text-slate-400 leading-relaxed max-w-2xl">
              {subText}
            </p>
          )}
        </div>
        {actionSlot && (
          <div className="flex items-center gap-2.5 shrink-0 sm:self-center flex-wrap">
            {actionSlot}
          </div>
        )}
      </div>
    </div>
  );
}

export default PageHeader;

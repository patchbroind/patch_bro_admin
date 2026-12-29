import React, { useState, forwardRef } from "react";
import { cn } from "./cn";

export const Avatar = forwardRef(
  (
    {
      src,
      name,
      size = "md", // xs, sm, md, lg, xl
      status, // online, offline, busy, away
      isOnline, // backward compat
      className,
      ...props
    },
    ref
  ) => {
    const [imageError, setImageError] = useState(false);

    const sizeStyles = {
      xs: "w-6 h-6 text-[9px]",
      sm: "w-8 h-8 text-[11px]",
      md: "w-10 h-10 text-xs font-bold",
      lg: "w-12 h-12 text-sm font-bold",
      xl: "w-16 h-16 text-base font-bold",
    };

    const statusDotSizes = {
      xs: "w-1.5 h-1.5",
      sm: "w-2 h-2",
      md: "w-2.5 h-2.5",
      lg: "w-3 h-3",
      xl: "w-3.5 h-3.5",
    };

    const statusColors = {
      online: "bg-emerald-400",
      offline: "bg-slate-500",
      busy: "bg-rose-500",
      away: "bg-amber-400",
    };

    const effectiveStatus = status || (isOnline ? "online" : undefined);

    const initials = name
      ? name
          .split(" ")
          .filter(Boolean)
          .map((p) => p[0])
          .slice(0, 2)
          .join("")
          .toUpperCase()
      : "PB";

    return (
      <div ref={ref} className={cn("relative inline-block shrink-0 select-none", className)} {...props}>
        {src && !imageError ? (
          <img
            src={src}
            alt={name || "User"}
            onError={() => setImageError(true)}
            className={cn("rounded-full object-cover border border-slate-700/80 shadow-sm", sizeStyles[size])}
          />
        ) : (
          <div
            className={cn(
              "rounded-full bg-slate-800 border border-slate-700/80 text-brand-400 flex items-center justify-center font-bold shadow-sm tracking-wider",
              sizeStyles[size]
            )}
          >
            {initials}
          </div>
        )}
        {effectiveStatus && (
          <span
            className={cn(
              "absolute bottom-0 right-0 block rounded-full ring-2 ring-slate-950",
              statusDotSizes[size],
              statusColors[effectiveStatus] || "bg-emerald-400"
            )}
          />
        )}
      </div>
    );
  }
);

Avatar.displayName = "Avatar";
export default Avatar;

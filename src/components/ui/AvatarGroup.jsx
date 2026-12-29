import React, { forwardRef } from "react";
import Avatar from "./Avatar";
import { cn } from "./cn";

export const AvatarGroup = forwardRef(
  (
    {
      users = [], // [{ name, src, status }]
      max = 4,
      size = "md", // xs, sm, md, lg
      className,
      ...props
    },
    ref
  ) => {
    const visibleUsers = users.slice(0, max);
    const overflowCount = users.length - max;

    const sizeStyles = {
      xs: "w-6 h-6 text-[9px]",
      sm: "w-8 h-8 text-[11px]",
      md: "w-10 h-10 text-xs font-bold",
      lg: "w-12 h-12 text-sm font-bold",
    };

    return (
      <div
        ref={ref}
        className={cn("flex items-center -space-x-2.5 overflow-hidden", className)}
        {...props}
      >
        {visibleUsers.map((user, idx) => (
          <Avatar
            key={user.id || idx}
            src={user.src || user.avatar_url}
            name={user.name || user.full_name}
            size={size}
            status={user.status}
            className="ring-2 ring-slate-950"
          />
        ))}
        {overflowCount > 0 && (
          <div
            className={cn(
              "rounded-full bg-slate-800 border border-slate-700 text-slate-300 flex items-center justify-center font-bold ring-2 ring-slate-950 select-none",
              sizeStyles[size]
            )}
          >
            +{overflowCount}
          </div>
        )}
      </div>
    );
  }
);

AvatarGroup.displayName = "AvatarGroup";
export default AvatarGroup;

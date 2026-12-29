import React, { forwardRef } from "react";
import { cn } from "./cn";

export const Card = forwardRef(
  (
    {
      children,
      variant = "default", // default, glass, interactive, outlined, glow
      padding = "md", // none, sm, md, lg
      className,
      ...props
    },
    ref
  ) => {
    const variantStyles = {
      default: "bg-slate-900/90 border border-slate-800 shadow-lg shadow-black/20",
      glass: "bg-slate-900/75 backdrop-blur-md border border-slate-800/80 shadow-xl shadow-black/25",
      interactive: "bg-slate-900/90 border border-slate-800 hover:border-slate-700 hover:bg-slate-900 transition-all duration-200 cursor-pointer shadow-lg",
      outlined: "bg-transparent border border-slate-800",
      glow: "bg-slate-900/90 border border-brand-500/20 shadow-lg shadow-brand-500/5",
    };

    const paddingStyles = {
      none: "p-0",
      sm: "p-3.5",
      md: "p-5",
      lg: "p-6",
    };

    return (
      <div
        ref={ref}
        className={cn("rounded-xl overflow-hidden", variantStyles[variant], paddingStyles[padding], className)}
        {...props}
      >
        {children}
      </div>
    );
  }
);

Card.displayName = "Card";

export const CardHeader = forwardRef(
  ({ title, subtitle, action, className, children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          "flex items-start justify-between gap-4 border-b border-slate-800/80 pb-3 mb-4",
          className
        )}
        {...props}
      >
        {children ? (
          children
        ) : (
          <>
            <div>
              {title && <h3 className="text-sm font-bold text-white tracking-tight">{title}</h3>}
              {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
            </div>
            {action && <div className="shrink-0">{action}</div>}
          </>
        )}
      </div>
    );
  }
);
CardHeader.displayName = "CardHeader";

export const CardContent = forwardRef(({ className, children, ...props }, ref) => (
  <div ref={ref} className={cn("text-slate-300 text-xs leading-relaxed", className)} {...props}>
    {children}
  </div>
));
CardContent.displayName = "CardContent";

export const CardFooter = forwardRef(({ className, children, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("flex items-center justify-between pt-4 mt-4 border-t border-slate-800/80", className)}
    {...props}
  >
    {children}
  </div>
));
CardFooter.displayName = "CardFooter";

export default Card;

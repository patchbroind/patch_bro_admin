import React from "react";
import { AlertCircle } from "lucide-react";
import { cn } from "@/utils/cn";

export function FormError({ error, className }) {
  if (!error) return null;
  return (
    <div className={cn("flex items-center gap-1.5 text-xs text-rose-400 font-medium", className)}>
      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
      <span>{typeof error === "string" ? error : error.message}</span>
    </div>
  );
}
export default FormError;

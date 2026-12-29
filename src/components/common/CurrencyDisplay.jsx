import React from "react";
import { formatCurrency } from "@/lib/formatters";
import { cn } from "@/lib/utils";

export default function CurrencyDisplay({
  amount,
  includeDecimals = false,
  colorize = false,
  className,
  prefix,
}) {
  const isNegative = Number(amount) < 0;
  const isZero = Number(amount) === 0;

  const colorClass = colorize
    ? isNegative
      ? "text-rose-400 font-semibold"
      : isZero
      ? "text-slate-400"
      : "text-emerald-400 font-semibold"
    : "";

  return (
    <span className={cn("inline-flex items-center tracking-tight font-medium", colorClass, className)}>
      {prefix && <span className="mr-1">{prefix}</span>}
      {formatCurrency(amount, includeDecimals)}
    </span>
  );
}

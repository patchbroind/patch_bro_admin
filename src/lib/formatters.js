import { format, formatDistanceToNow, isValid, parseISO } from "date-fns";

/**
 * Format number as Indian Rupee (₹) with Indian digit grouping (Lakhs, Crores)
 * e.g., 125000 -> ₹1,25,000
 */
export function formatCurrency(amount, includeDecimals = false) {
  if (amount === null || amount === undefined || isNaN(amount)) {
    return "₹0";
  }

  const num = Number(amount);
  const formatter = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: includeDecimals ? 2 : 0,
    maximumFractionDigits: includeDecimals ? 2 : 0,
  });

  return formatter.format(num);
}

/**
 * Format raw number with Indian numbering grouping (no currency symbol)
 */
export function formatIndianNumber(num) {
  if (num === null || num === undefined || isNaN(num)) return "0";
  return new Intl.NumberFormat("en-IN").format(Number(num));
}

/**
 * Safely parse date from string or Date object
 */
function parseDateSafely(dateInput) {
  if (!dateInput) return null;
  if (dateInput instanceof Date) return isValid(dateInput) ? dateInput : null;
  const parsed = parseISO(dateInput);
  if (isValid(parsed)) return parsed;
  const fallback = new Date(dateInput);
  return isValid(fallback) ? fallback : null;
}

/**
 * Format date in readable admin format e.g. "19 Sep 2026, 04:30 PM"
 */
export function formatDateTime(dateInput, pattern = "dd MMM yyyy, hh:mm a") {
  const d = parseDateSafely(dateInput);
  if (!d) return "—";
  return format(d, pattern);
}

/**
 * Format date only e.g. "19 Sep 2026"
 */
export function formatDate(dateInput, pattern = "dd MMM yyyy") {
  const d = parseDateSafely(dateInput);
  if (!d) return "—";
  return format(d, pattern);
}

/**
 * Format relative time e.g. "2 hours ago"
 */
export function formatRelative(dateInput) {
  const d = parseDateSafely(dateInput);
  if (!d) return "—";
  return formatDistanceToNow(d, { addSuffix: true });
}

export const formatRelativeTime = formatRelative;

/**
 * Format Indian Phone Numbers e.g. "+91 98765 43210"
 */
export function formatPhoneNumber(phone) {
  if (!phone) return "—";
  const cleaned = phone.replace(/\D/g, "");
  if (cleaned.length === 10) {
    return `+91 ${cleaned.slice(0, 5)} ${cleaned.slice(5)}`;
  }
  if (cleaned.length === 12 && cleaned.startsWith("91")) {
    return `+91 ${cleaned.slice(2, 7)} ${cleaned.slice(7)}`;
  }
  return phone;
}

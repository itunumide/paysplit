export const koboToNaira = (kobo: number): number => kobo / 100;
export const nairaToKobo = (naira: number): number => Math.round(naira * 100);

export const toNaira = koboToNaira;
export const toKobo = nairaToKobo;

/** Parse a user-typed amount ("₦1,500,000") into a number. */
export const parseAmount = (s: string): number => Number(s.replace(/[₦,\s]/g, ""));

export function formatNaira(kobo: number): string {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(kobo / 100);
}

const compact = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  notation: "compact",
  maximumFractionDigits: 1,
});

export function formatCompactNaira(kobo: number): string {
  return compact.format(kobo / 100);
}

/** "NGN 1,234.56" — plain currency label without the ₦ symbol. */
export function formatNairaPlain(kobo: number): string {
  return `NGN ${(kobo / 100).toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function formatDate(value: string | Date): string {
  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

/** "Nov 21, 2025" */
export function formatDay(value: string | Date): string {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "-";
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" }).format(d);
}

/** "Nov 21" (short, no year) */
export function formatMonthDay(value: string | Date): string {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "-";
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" }).format(d);
}

export function ordinal(n: number): string {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}

/** "25th" — ordinal day-of-month label. */
export const formatOrdinal = ordinal;

/** { weekday: "Saturday", rest: "December 25th, 2025" } */
export function formatLongDate(d: Date = new Date()): { weekday: string; rest: string } {
  const weekday = d.toLocaleDateString("en-US", { weekday: "long" });
  const month = d.toLocaleDateString("en-US", { month: "long" });
  return { weekday, rest: `${month} ${ordinal(d.getDate())}, ${d.getFullYear()}` };
}

/** "Nov 21, 2025 | 12:00PM" (table rows) */
export function formatTableDate(value: string | Date): string {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "-";
  return `${formatDay(d)} | ${time12(d, "numeric").replace(" ", "")}`;
}

/** "Oct 25, 2026 at 09:00 AM" (receipts) */
export function formatTimestamp(value: string | Date): string {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "-";
  return `${formatDay(d)} at ${time12(d, "2-digit")}`;
}

function time12(d: Date, digits: "numeric" | "2-digit") {
  return new Intl.DateTimeFormat("en-US", { hour: digits, minute: "2-digit", hour12: true }).format(d);
}

export function greeting(d: Date = new Date()): string {
  const h = d.getHours();
  return h < 12 ? "Good Morning" : h < 17 ? "Good Afternoon" : "Good Evening";
}

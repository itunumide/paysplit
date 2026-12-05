import { cn } from "@/lib/utils";

function statusStyle(status: string): { label: string; className: string } {
  const s = status.toLowerCase();
  if (["success", "successful", "completed"].includes(s)) return { label: "Success", className: "bg-green-50 text-green-700" };
  if (["pending", "processing"].includes(s)) return { label: "Pending", className: "bg-amber-50 text-amber-700" };
  if (s === "failed") return { label: "Failed", className: "bg-red-50 text-red-600" };
  if (s === "reversed") return { label: "Reversed", className: "bg-slate-100 text-slate-600" };
  return { label: status || "-", className: "bg-slate-100 text-slate-600" };
}

/** Status is always shown as text, never by colour alone. */
export function StatusPill({ status, className }: { status: string; className?: string }) {
  const s = statusStyle(status);
  return <span className={cn("rounded-md px-2 py-0.5 text-[11px] font-medium", s.className, className)}>{s.label}</span>;
}

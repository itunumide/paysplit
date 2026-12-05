import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface DashboardSectionProps {
  title: string;
  children: ReactNode;
  className?: string;
  headerClassName?: string;
  padding?: "2" | "3" | "5";
}

export function DashboardSection({
  title,
  children,
  className,
  headerClassName,
  padding = "3",
}: DashboardSectionProps) {
  const pad = padding === "2" ? "p-2" : padding === "5" ? "p-5" : "p-3";
  return (
    <section
      aria-labelledby={title.toLowerCase().replace(/\s+/g, "-")}
      className={cn("rounded-2xl border border-slate-200 bg-white", pad, className)}
    >
      {title && (
        <div className={cn("flex items-center justify-between px-4 py-3", headerClassName)}>
          <h2 id={title.toLowerCase().replace(/\s+/g, "-")} className="text-[15px] text-slate-700">
            {title}
          </h2>
        </div>
      )}
      <div className={`rounded-2xl border border-slate-200 bg-white p-5 ${title ? "mt-0" : ""}`}>{children}</div>
    </section>
  );
}

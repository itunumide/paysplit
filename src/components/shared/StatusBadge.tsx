import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

type Status =
  | "successful"
  | "pending"
  | "failed"
  | "skipped"
  | "partially_completed"

const statusVariants: Record<Status, string> = {
  successful: "bg-green-100 text-green-800 border-green-200",
  pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
  failed: "bg-red-100 text-red-800 border-red-200",
  skipped: "bg-slate-100 text-slate-800 border-slate-200",
  partially_completed: "bg-blue-100 text-blue-800 border-blue-200",
}

interface StatusBadgeProps {
  status: string
  className?: string
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const normalized = status.toLowerCase().replace(/\s+/g, "_")
  const variant = normalized as Status
  return (
    <Badge variant="outline" className={cn(statusVariants[variant], className)}>
      {status}
    </Badge>
  )
}

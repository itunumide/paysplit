import { cn } from "@/lib/utils";

interface DashboardErrorProps {
  message: string;
  onRetry: () => void;
  className?: string;
}

export function DashboardError({ message, onRetry, className }: DashboardErrorProps) {
  return (
    <p
      role="alert"
      className={cn("mt-3 text-sm text-red-600", className)}
    >
      {message}{" "}
      <button type="button" onClick={() => void onRetry()} className="underline">
        Retry
      </button>
    </p>
  );
}

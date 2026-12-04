import { Button } from "@/components/ui/button"

interface ErrorStateProps {
  message: string
  onRetry?: () => void
}

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-10 text-center">
      <p className="text-destructive">{message}</p>
      {onRetry && <Button onClick={onRetry} className="mt-4">
        Retry
      </Button>}
    </div>
  )
}

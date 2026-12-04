import { formatNaira } from "@/lib/format"

interface MoneyTextProps {
  amount: number
  className?: string
}

export function MoneyText({ amount, className }: MoneyTextProps) {
  return <span className={className}>{formatNaira(amount)}</span>
}

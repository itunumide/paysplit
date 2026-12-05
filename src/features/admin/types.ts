import { useEffect, useState } from 'react'

export function useDebounced<T>(value: T, ms = 300) {
  const [v, setV] = useState(value)
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms)
    return () => clearTimeout(t)
  }, [value, ms])
  return v
}
export interface AdminOverview {
  totalUsers: number
  verifiedUsers: number
  unverifiedUsers: number
  verificationRate: number
  salaryPaid: number
  employeesPaid: number
}

export interface AdminUserRow {
  id: string
  name: string
  email: string
  joinedAt?: string
  verified: boolean
  status: string
}

export type PaymentStatus = 'pending' | 'success' | 'failed' | 'reversed'

export interface AdminPaymentRow {
  reference: string
  employeeName: string
  employeeEmail: string
  status: PaymentStatus
  amount: number
  createdAt?: string
}

export interface AdminPaymentDetail extends AdminPaymentRow {
  sender?: string
  narration?: string
  providerReference?: string
}

export interface Paginated<T> { items: T[]; total: number }

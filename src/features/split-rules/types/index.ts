export type RuleStatus = 'active' | 'paused'
export type DestinationType = 'wallet' | 'beneficiary'
export type RuleMethod = 'fixed' | 'percentage'
export type StatusFilter = 'all' | RuleStatus

export interface SplitRule {
  id: string
  name: string
  priority: number
  method: RuleMethod
  /** fixed: kobo, percentage: percent (up to 2 decimals) */
  value: number
  status: RuleStatus
  destinationType: DestinationType
  destinationId: string
  destinationName: string
  createdAt?: string
  allocatedThisMonth: number
}

export interface RuleSummary {
  salaryBaseline: number
  totalAllocated: number
  remainder: number
}

export interface Paginated<T> { items: T[]; total: number }

export interface RulePayload {
  name: string
  priority: number
  destinationType: DestinationType
  walletId?: string
  beneficiaryId?: string
  method: RuleMethod
  value: number
  status?: RuleStatus
}

export interface WalletOption { id: string; name: string; balance: number }
export interface BeneficiaryOption { id: string; name: string; bankName: string; paused: boolean }
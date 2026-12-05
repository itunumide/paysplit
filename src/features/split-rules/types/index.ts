export type StatusFilter = 'all' | 'active' | 'paused'

export type RuleMethod = 'fixed' | 'percentage'

export interface SplitRule {
  id: string
  name: string
  priority: number
  destinationType: 'wallet' | 'beneficiary'
  destinationId: string
  method: RuleMethod
  value: number
  status: 'active' | 'paused'
  createdAt: string
  updatedAt: string
}

export interface RulePayload {
  name: string
  priority: number
  destinationType: 'wallet' | 'beneficiary'
  method: RuleMethod
  value: number
  walletId?: string
  beneficiaryId?: string
  status?: 'active' | 'paused'
}

export interface Wallet {
  id: string
  name: string
  balance: number
}

export interface Beneficiary {
  id: string
  name: string
  bankName: string
  paused: boolean
}
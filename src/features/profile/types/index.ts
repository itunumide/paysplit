export type Channel = 'push' | 'sms' | 'email'
export type NotifKey = 'salaryReceived' | 'splitCompleted' | 'transferUpdates' | 'accountUpdates'
export type ChannelPrefs = Record<NotifKey, boolean>
export type NotificationPrefs = Record<Channel, ChannelPrefs>

export interface SalaryAccount { accountNumber: string; accountName: string; bankName: string }
export interface Income { employerName: string; /** kobo */ monthlyAmount: number; paydayDay: number }

export interface Profile {
  firstName: string
  lastName: string
  email: string
  phoneNumber: string
  profileImageUrl: string | null
  tier: string
  accountId: string
  memberSince?: string
  kycApproved: boolean
  passwordUpdatedAt?: string
  account: SalaryAccount | null
  income: Income | null
  notifications: NotificationPrefs
}

export interface WalletItem { id: string; name: string; category: string; balance: number; accent: string }
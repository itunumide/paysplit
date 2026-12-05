export interface Option {
  id: string
  label: string
}

export interface Income {
  employerName: string
  /** kobo */
  monthlyAmount: number
  paydayDay: number
}

export interface SetupProgress {
  percent: number
  complete: boolean
  startStep: number
}
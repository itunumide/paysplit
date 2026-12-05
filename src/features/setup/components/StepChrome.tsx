import type { ReactNode } from 'react'
import { ModalButton } from '@/components/shared/Modal'

export const StepTitle = ({ children }: { children: ReactNode }) => (
  <h3 className="mb-4 text-[15px] font-medium text-slate-900">{children}</h3>
)

export function StepFooter({ secondary, onSecondary, primary, pending, disabled }: {
  secondary: string; onSecondary: () => void; primary: string; pending?: boolean; disabled?: boolean
}) {
  return (
    <div className="mt-6 grid grid-cols-2 gap-3 border-t border-slate-100 pt-5">
      <ModalButton variant="outline" type="button" onClick={onSecondary} loading={pending}>{secondary}</ModalButton>
      <ModalButton type="submit" loading={pending} disabled={disabled}>{primary}</ModalButton>
    </div>
  )
}
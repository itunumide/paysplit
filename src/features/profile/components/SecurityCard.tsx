import { useState } from 'react'
import type { Profile } from '../types'
import { ChangePasswordDialog } from './ChangePasswordDialog'
import { outlineBtn, Section } from './ui'

export function SecurityCard({ profile }: { profile: Profile }) {
  const [open, setOpen] = useState(false)
  const updated = profile.passwordUpdatedAt ? new Date(profile.passwordUpdatedAt).toLocaleDateString('en-GB').replaceAll('/', '.') : null
  return (
    <Section title="Security">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-medium">Password</p>
          {updated && <p className="text-xs text-slate-500">Last updated {updated}</p>}
        </div>
        <button onClick={() => setOpen(true)} className={outlineBtn}>Change password</button>
      </div>
      <ChangePasswordDialog open={open} onOpenChange={setOpen} />
    </Section>
  )
}
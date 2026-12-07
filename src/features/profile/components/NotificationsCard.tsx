import { useState } from 'react'
import { toast } from 'sonner'
import { getErrorMessage } from '@/lib/errors'
import { useToggleNotification } from '../hooks'
import type { Channel, NotifKey, Profile } from '../types'
import { Section } from './ui'

const CHANNELS: { id: Channel; label: string }[] = [
  { id: 'push', label: 'Push Notifications' }, { id: 'sms', label: 'SMS Alerts' }, { id: 'email', label: 'Email Notifications' },
]
const ITEMS: { key: NotifKey; title: string; sub: string }[] = [
  { key: 'salaryReceived', title: 'Salary received', sub: 'When your salary lands in your account' },
  { key: 'splitCompleted', title: 'Split completed', sub: 'When a salary split finishes running' },
  { key: 'transferUpdates', title: 'Transfer updates', sub: 'When a transfer is processed, fails or is reversed' },
  { key: 'accountUpdates', title: 'Account updates', sub: 'Security and account changes' },
]

export function NotificationsCard({ profile }: { profile: Profile }) {
  const [channel, setChannel] = useState<Channel>('push')
  const toggle = useToggleNotification()
  const prefs = profile.notifications?.[channel] ?? {}

  return (
    <Section title="Notifications">
      <div role="tablist" className="mb-4 inline-flex rounded-lg bg-slate-100 p-0.5">
        {CHANNELS.map((c) => (
          <button
            key={c.id} role="tab" aria-selected={channel === c.id} onClick={() => setChannel(c.id)}
            className={`rounded-md px-3 py-1.5 text-xs ${channel === c.id ? 'bg-white font-medium text-[#2fa3f7] shadow-sm' : 'text-slate-500'}`}
          >{c.label}</button>
        ))}
      </div>
      {channel !== 'email' && (
        <p className="mb-3 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">Only email alerts are delivered for now. Your {channel === 'push' ? 'push' : 'SMS'} choices are saved for when they launch.</p>
      )}
      <ul className="divide-y divide-slate-100">
        {ITEMS.map((i) => {
          const on = prefs[i.key]
          return (
            <li key={i.key} className="flex items-center justify-between gap-4 py-3">
              <div><p className="text-sm text-slate-900">{i.title}</p><p className="text-xs text-slate-500">{i.sub}</p></div>
              <button
                role="switch" aria-checked={on} aria-label={`${i.title} (${channel})`}
                onClick={() => toggle.mutate({ channel, key: i.key, value: !on }, { onError: (e) => toast.error(getErrorMessage(e)) })}
                className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${on ? 'bg-[#2fa3f7]' : 'bg-slate-200'}`}
              >
                <span className={`absolute top-0.5 size-5 rounded-full bg-white shadow transition-all ${on ? 'left-5.5' : 'left-0.5'}`} />
              </button>
            </li>
          )
        })}
      </ul>
    </Section>
  )
}
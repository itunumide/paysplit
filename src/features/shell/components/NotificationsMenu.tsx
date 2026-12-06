import { Popover } from '@base-ui/react/popover'
import { Bell } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMarkAllRead, useMarkRead, useNotifications } from '../hooks'
import type { AppNotification } from '../api'

const timeAgo = (iso?: string) => {
  if (!iso) return ''
  const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000)
  if (s < 60) return 'Just now'
  if (s < 3600) return `${Math.floor(s / 60)}m ago`
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`
  return new Date(iso).toLocaleDateString('en-NG', { timeZone: 'Africa/Lagos', month: 'short', day: 'numeric' })
}

export function NotificationsMenu() {
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()
  const feed = useNotifications()
  const markRead = useMarkRead()
  const markAll = useMarkAllRead()
  const unread = feed.data?.unreadCount ?? 0
  const items = feed.data?.items ?? []

  const openItem = (n: AppNotification) => {
    if (!n.read) markRead.mutate(n.id)
    setOpen(false)
    navigate('/app/transactions')
  }

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger
        aria-label={unread ? `Notifications, ${unread} unread` : 'Notifications'}
        className="relative grid size-9 place-items-center rounded-lg border border-slate-200 bg-white hover:bg-slate-50"
      >
        <Bell className="size-4" />
        {unread > 0 && (
          <span aria-hidden className="absolute -right-1 -top-1 grid min-w-4 place-items-center rounded-full bg-[#2fa3f7] px-1 text-[10px] font-semibold leading-4 text-white">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner sideOffset={8} align="end" className="z-50">
          <Popover.Popup className="w-85 max-w-[calc(100vw-2rem)] rounded-2xl border border-slate-200 bg-white shadow-xl outline-none">
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
              <h2 className="text-sm font-semibold text-slate-900">Notifications</h2>
              <button
                onClick={() => markAll.mutate()} disabled={unread === 0 || markAll.isPending}
                className="text-xs text-[#2fa3f7] hover:underline disabled:text-slate-400 disabled:no-underline"
              >Mark all as read</button>
            </div>

            <ul className="max-h-95 overflow-y-auto">
              {feed.isLoading && <li className="px-4 py-6"><div className="h-4 animate-pulse rounded bg-slate-100" /></li>}
              {feed.isError && <li className="px-4 py-6 text-center text-xs text-slate-500">Couldn’t load notifications. <button className="text-[#2fa3f7] underline" onClick={() => feed.refetch()}>Try again</button></li>}
              {!feed.isLoading && !feed.isError && items.length === 0 && <li className="px-4 py-8 text-center text-xs text-slate-500">You’re all caught up.</li>}
              {items.map((n) => (
                <li key={n.id}>
                  <button onClick={() => openItem(n)} className={`flex w-full gap-3 px-4 py-3 text-left hover:bg-slate-50 ${n.read ? '' : 'bg-sky-50/60'}`}>
                    <span aria-hidden className={`mt-1.5 size-2 shrink-0 rounded-full ${n.read ? 'bg-transparent' : 'bg-[#2fa3f7]'}`} />
                    <span className="min-w-0">
                      <span className="block text-[13px] font-medium text-slate-900">{n.title}</span>
                      {n.message && <span className="mt-0.5 line-clamp-2 block text-xs text-slate-600">{n.message}</span>}
                      <span className="mt-1 block text-[11px] text-slate-400">{timeAgo(n.createdAt)}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  )
}

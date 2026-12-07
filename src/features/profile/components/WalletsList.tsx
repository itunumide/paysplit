import { Activity, ChevronRight, PiggyBank, Plane, Wallet } from 'lucide-react'
import type { ComponentType } from 'react'
import { Link } from 'react-router-dom'
import { formatNaira } from '@/lib/format'
import { useProfileWallets } from '../hooks'

// Full class strings so Tailwind can see them.
const ACCENTS: Record<string, { row: string; icon: string }> = {
  green: { row: 'from-green-50', icon: 'bg-green-600' },
  orange: { row: 'from-orange-50', icon: 'bg-orange-500' },
  purple: { row: 'from-purple-50', icon: 'bg-purple-500' },
  blue: { row: 'from-sky-50', icon: 'bg-sky-500' },
  red: { row: 'from-red-50', icon: 'bg-red-500' },
  yellow: { row: 'from-yellow-50', icon: 'bg-yellow-500' },
  teal: { row: 'from-teal-50', icon: 'bg-teal-500' },
  pink: { row: 'from-pink-50', icon: 'bg-pink-500' },
}
const iconFor = (category: string): ComponentType<{ className?: string }> => {
  const c = category.toLowerCase()
  if (/travel|vacation|trip/.test(c)) return Plane
  if (/emergency/.test(c)) return Activity
  if (/saving|invest/.test(c)) return PiggyBank
  return Wallet
}

export function WalletsList() {
  const { data, isLoading, isError } = useProfileWallets()
  return (
    <section>
      <h2 className="mb-2.5 px-2 text-[15px] font-medium text-slate-700">Wallets</h2>
      <ul className="space-y-1.5">
        {isLoading && <li className="h-14 animate-pulse rounded-xl bg-slate-100" />}
        {isError && <li className="rounded-xl bg-red-50 px-3 py-2.5 text-sm text-red-700">Couldn’t load your wallets.</li>}
        {data?.length === 0 && <li className="rounded-xl border border-dashed border-slate-300 px-3 py-4 text-center text-sm text-slate-500">No wallets yet. Create one from Destination.</li>}
        {data?.map((w) => {
          const accent = ACCENTS[w.accent] ?? ACCENTS.blue
          const Icon = iconFor(w.category)
          return (
            <li key={w.id}>
              <Link to={`/app/destinations/wallets/${w.id}`} className={`flex items-center gap-3 rounded-xl bg-linear-to-r ${accent.row} to-white px-3 py-2.5 hover:shadow-sm`}>
                <span className={`grid size-9 place-items-center rounded-lg text-white ${accent.icon}`}><Icon className="size-4.5" /></span>
                <span className="flex-1">
                  <span className="block text-[13px] font-medium text-slate-900">{w.name}</span>
                  <span className="block text-[11px] text-slate-500">{w.category}</span>
                </span>
                <span className="text-sm font-semibold">{formatNaira(w.balance)}</span>
                <ChevronRight className="size-4 text-slate-500" />
              </Link>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
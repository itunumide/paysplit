import { Link, NavLink } from 'react-router-dom'
import { Logo } from '@/features/admin-auth/components/AuthShell'
import { NotificationsMenu } from './NotificationsMenu'
import { SearchButton } from './SearchDialog'
import { UserMenu } from './UserMenu'

const LINKS = [
  { to: '/app', label: 'Dashboard' },
  { to: '/app/transactions', label: 'Transactions' },
  { to: '/app/destinations', label: 'Destination' },
  { to: '/app/splits', label: 'Split Rules' },
]

const linkCls = ({ isActive }: { isActive: boolean }) =>
  `whitespace-nowrap border-b-2 px-0.5 py-5 text-xs md:py-5.5 ${isActive ? 'border-[#2fa3f7] font-semibold text-slate-900' : 'border-transparent text-slate-700 hover:text-slate-900'}`

export function AppNavbar() {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-350 items-center justify-between px-6">
        <Link to="/app" aria-label="Paysplit home" className="py-3"><Logo /></Link>

        <nav aria-label="Main" className="hidden items-center gap-7 md:flex">
          {LINKS.map((l) => <NavLink key={l.to} to={l.to} className={linkCls} end={l.to === '/app'}>{l.label}</NavLink>)}
        </nav>

        <div className="flex items-center gap-2.5 py-3">
          <SearchButton />
          <NotificationsMenu />
          <UserMenu />
        </div>
      </div>

      <nav aria-label="Main" className="flex gap-6 overflow-x-auto border-t border-slate-100 px-6 md:hidden">
        {LINKS.map((l) => <NavLink key={l.to} to={l.to} className={linkCls} end={l.to === '/app'}>{l.label}</NavLink>)}
      </nav>
    </header>
  )
}

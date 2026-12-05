import { Globe } from 'lucide-react'
import type { ReactNode } from 'react'

export function Logo() {
  return (
    <span className="flex items-center gap-2 text-sm font-semibold text-slate-900">
      <svg aria-hidden viewBox="0 0 24 24" className="size-6">
        <circle cx="12" cy="12" r="11" fill="#2fa3f7" />
        <path d="M7 19 17 5" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
      Paysplit
    </span>
  )
}

export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <header className="border-b border-slate-200 px-8 py-5"><Logo /></header>
      <main className="flex flex-1 items-center justify-center px-5 py-16">{children}</main>
      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 px-8 py-5 text-xs">
        <p className="flex flex-wrap gap-x-2 text-slate-900">
          Paysplit {new Date().getFullYear()}
          <a href="/terms" className="text-slate-500 underline underline-offset-2 hover:text-slate-900">Terms of Use</a>
          <a href="/privacy" className="text-slate-500 underline underline-offset-2 hover:text-slate-900">Privacy Policy</a>
        </p>
        <p className="flex items-center gap-2 text-slate-900">
          <Globe className="size-3.5 text-slate-500" aria-hidden />
          English <span className="text-slate-500 underline underline-offset-2">United States</span>
        </p>
      </footer>
    </div>
  )
}

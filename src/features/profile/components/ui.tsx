import type { ReactNode } from 'react'

export const inputCls =
  'w-full rounded-lg border border-slate-200 bg-white px-3.5 py-3 text-sm outline-none focus:border-[#2fa3f7] focus:ring-2 focus:ring-[#2fa3f7]/25 disabled:bg-slate-50 disabled:text-slate-500'

export const outlineBtn =
  'rounded-lg border border-[#2fa3f7] px-4 py-2.5 text-sm text-[#2fa3f7] hover:bg-[#2fa3f7]/5 disabled:opacity-60'

export const primaryBtn =
  'rounded-lg bg-[#2fa3f7] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#1d8de0] disabled:opacity-60'

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="mb-2.5 px-1 text-[15px] font-medium text-slate-700">{title}</h2>
      <div className="rounded-xl border border-slate-200 bg-white p-4">{children}</div>
    </section>
  )
}

export function Field({ label, htmlFor, error, hint, children }: { label: string; htmlFor: string; error?: string; hint?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1.5 block text-xs font-medium text-slate-700">{label}</label>
      {children}
      {error ? <p className="mt-1 text-xs text-red-600">{error}</p> : hint ? <p className="mt-1 text-xs text-slate-500">{hint}</p> : null}
    </div>
  )
}

export function SaveBar({ visible, pending, onReset }: { visible: boolean; pending: boolean; onReset: () => void }) {
  if (!visible) return null
  return (
    <div className="mt-4 flex justify-end gap-2.5">
      <button type="button" onClick={onReset} className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm hover:bg-slate-50">Discard</button>
      <button type="submit" disabled={pending} className={primaryBtn}>{pending ? 'Saving…' : 'Save changes'}</button>
    </div>
  )
}
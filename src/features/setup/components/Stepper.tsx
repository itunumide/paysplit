import { Briefcase, Check, FileText, Split, Wallet } from 'lucide-react'

const STEPS = [
  { title: 'Income', sub: 'Salary Info', Icon: Briefcase },
  { title: 'Wallets', sub: 'Savings Vault', Icon: Wallet },
  { title: 'Recipients', sub: 'Beneficiary', Icon: FileText },
  { title: 'Rules', sub: 'Split Strategy', Icon: Split },
]

export function Stepper({ current }: { current: number }) {
  return (
    <ol className="mx-auto mb-6 flex max-w-md items-start" aria-label="Setup progress">
      {STEPS.map((s, i) => {
        const done = i < current, active = i === current
        return (
          <li key={s.title} className="flex flex-1 items-start last:flex-none" aria-current={active ? 'step' : undefined}>
            <div className="flex w-17 flex-col items-center text-center">
              <span className={`grid size-10 place-items-center rounded-xl border ${done || active ? 'border-transparent bg-[#d7ecff] text-[#2fa3f7]' : 'border-slate-200 bg-white text-slate-400'}`}>
                {done ? <Check className="size-4.5" /> : <s.Icon className="size-4.5" />}
              </span>
              <span className={`mt-1.5 text-[13px] ${active ? 'font-medium text-slate-900' : 'text-slate-600'}`}>{s.title}</span>
              <span className="text-[10px] text-slate-400">{s.sub}</span>
            </div>
            {i < STEPS.length - 1 && <span aria-hidden className={`mt-5 h-px flex-1 ${i < current ? 'bg-[#2fa3f7]' : 'bg-slate-200'}`} />}
          </li>
        )
      })}
    </ol>
  )
}
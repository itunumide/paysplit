import { ArrowRight } from 'lucide-react'

const SUPPORT_EMAIL = 'support@paysplit.com' // replace with your support channel

export function SupportCard() {
  return (
    <section>
      <h2 className="mb-2.5 px-2 text-[15px] font-medium text-slate-700">Here to help</h2>
      <div className="rounded-xl border border-slate-200 bg-white p-4 text-xs text-slate-600">
        <p>Questions about your account? Our support team is available around the clock.</p>
        <a href={`mailto:${SUPPORT_EMAIL}`} className="mt-3 inline-flex items-center gap-1 text-[#2fa3f7] hover:underline">Contact support <ArrowRight className="size-3.5" /></a>
      </div>
    </section>
  )
}
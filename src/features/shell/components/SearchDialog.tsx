import { Search } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Modal } from '@/components/shared/Modal'

export function SearchButton() {
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const navigate = useNavigate()

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const term = q.trim()
    if (!term) return
    setOpen(false)
    setQ('')
    navigate(`/app/transactions?search=${encodeURIComponent(term)}`)
  }

  return (
    <>
      <button onClick={() => setOpen(true)} aria-label="Search transactions" className="grid size-9 place-items-center rounded-lg border border-slate-200 bg-white hover:bg-slate-50">
        <Search className="size-4" />
      </button>
      <Modal open={open} onOpenChange={setOpen} title="Search" description="Find a transaction by reference, destination, narration or category.">
        <form onSubmit={submit}>
          <label htmlFor="global-search" className="sr-only">Search transactions</label>
          <input
            id="global-search" autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="e.g Emergency Fund"
            className="w-full rounded-lg border border-slate-200 px-3.5 py-3 text-sm outline-none focus:border-[#2fa3f7] focus:ring-2 focus:ring-[#2fa3f7]/25"
          />
          <button type="submit" disabled={!q.trim()} className="mt-4 w-full rounded-lg bg-[#2fa3f7] py-3 text-sm font-medium text-white hover:bg-[#1d8de0] disabled:opacity-60">Search</button>
        </form>
      </Modal>
    </>
  )
}

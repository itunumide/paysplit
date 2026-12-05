import { useRef } from 'react'
import { Copy } from 'lucide-react'
import { toast } from 'sonner'
import { getErrorMessage } from '@/lib/errors'
import { useRemoveImage, useUploadImage } from '../hooks'
import type { Profile } from '../types'
import { copyText } from './clipboard'
import { outlineBtn } from './ui'

const MAX = 5 * 1024 * 1024
const TYPES = ['image/png', 'image/jpeg', 'image/webp']

export function ProfileCard({ profile }: { profile: Profile }) {
  const fileRef = useRef<HTMLInputElement>(null)
  const upload = useUploadImage()
  const remove = useRemoveImage()
  const initials = `${profile.firstName[0] ?? ''}${profile.lastName[0] ?? ''}`.toUpperCase()
  const since = profile.memberSince ? new Date(profile.memberSince).toLocaleDateString('en-NG', { month: 'long', year: 'numeric' }) : '–'

  const onFile = async (file?: File) => {
    if (!file) return
    if (!TYPES.includes(file.type)) return void toast.error('Use a PNG, JPG or WebP image.')
    if (file.size > MAX) return void toast.error('That image is over 5MB. Choose a smaller one.')
    try { await upload.mutateAsync(file); toast.success('Profile photo updated') } catch (e) { toast.error(getErrorMessage(e)) }
    if (fileRef.current) fileRef.current.value = ''
  }

  return (
    <section className="rounded-2xl bg-linear-to-b from-[#eaf5ff] to-[#f6fbff] p-5">
      <div className="flex items-center gap-4">
        {profile.profileImageUrl ? (
          <img src={profile.profileImageUrl} alt="" className="size-16 rounded-full object-cover" />
        ) : (
          <div aria-hidden className="grid size-16 place-items-center rounded-full bg-slate-900 text-lg font-semibold text-white">{initials}</div>
        )}
        <div>
          <p className="text-xl text-slate-900">{profile.firstName} {profile.lastName}</p>
          {profile.tier && <p className="text-xs text-slate-500">{profile.tier}</p>}
        </div>
      </div>

      <dl className="mt-5 space-y-2 border-t border-slate-200/70 pt-4 text-xs">
        <div className="flex items-center justify-between">
          <dt className="text-slate-500">Account ID:</dt>
          <dd className="flex items-center gap-1.5 text-[13px] font-medium text-slate-900">
            {profile.accountId || '–'}
            {profile.accountId && (
              <button aria-label="Copy account ID" onClick={() => copyText(profile.accountId, 'Account ID')} className="rounded p-1 hover:bg-white/70"><Copy className="size-3.5" /></button>
            )}
          </dd>
        </div>
        <div className="flex items-center justify-between">
          <dt className="text-slate-500">Member since:</dt>
          <dd className="text-[13px] font-medium text-slate-900">{since}</dd>
        </div>
      </dl>

      <input ref={fileRef} type="file" accept={TYPES.join(',')} hidden onChange={(e) => onFile(e.target.files?.[0])} />
      <button onClick={() => fileRef.current?.click()} disabled={upload.isPending} className={`${outlineBtn} mt-5 w-full bg-white`}>
        {upload.isPending ? 'Uploading…' : 'Change profile photo'}
      </button>
      {profile.profileImageUrl && (
        <button
          onClick={() => remove.mutate(undefined, { onError: (e) => toast.error(getErrorMessage(e)), onSuccess: () => toast.success('Profile photo removed') })}
          disabled={remove.isPending} className="mt-2 w-full text-center text-xs text-slate-500 hover:text-slate-900"
        >Remove photo</button>
      )}
    </section>
  )
}
import type { Me } from '../api'

export function Avatar({ me, size = 'size-6' }: { me?: Me; size?: string }) {
  if (me?.profileImageUrl) return <img src={me.profileImageUrl} alt="" className={`${size} rounded-full object-cover`} />
  const initials = `${me?.firstName?.[0] ?? ''}${me?.lastName?.[0] ?? ''}`.toUpperCase() || 'P'
  return <span aria-hidden className={`${size} grid place-items-center rounded-full bg-slate-900 text-[10px] font-semibold text-white`}>{initials}</span>
}

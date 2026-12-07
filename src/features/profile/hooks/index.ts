import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  changePassword, fetchProfile, fetchWallets, removeProfileImage, saveIncome, saveNotificationPrefs, updatePersonal, uploadProfileImage,
} from '../api'
import type { Channel, ChannelPrefs, NotifKey, Profile } from '../types'

const PROFILE = ['profile']

export const useProfile = () => useQuery({ queryKey: PROFILE, queryFn: fetchProfile })
export const useProfileWallets = () => useQuery({ queryKey: ['wallets', 'profile'], queryFn: fetchWallets })

function useRefreshProfile() {
  const qc = useQueryClient()
  // ['auth'] covers the header's current-user query (name, avatar).
  return () => Promise.all([qc.invalidateQueries({ queryKey: PROFILE }), qc.invalidateQueries({ queryKey: ['auth'] })])
}

export function useUpdatePersonal() {
  const done = useRefreshProfile()
  return useMutation({ mutationFn: updatePersonal, onSuccess: done })
}
export function useSaveIncome() {
  const done = useRefreshProfile()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: saveIncome,
    onSuccess: () => Promise.all([done(), qc.invalidateQueries({ queryKey: ['setup'] }), qc.invalidateQueries({ queryKey: ['split-rules'] })]),
  })
}
export function useUploadImage() {
  const done = useRefreshProfile()
  return useMutation({ mutationFn: uploadProfileImage, onSuccess: done })
}
export function useRemoveImage() {
  const done = useRefreshProfile()
  return useMutation({ mutationFn: removeProfileImage, onSuccess: done })
}
export const useChangePassword = () => useMutation({ mutationFn: changePassword })

/** Toggles flip instantly and roll back if the request fails. */
export function useToggleNotification() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (v: { channel: Channel; key: NotifKey; value: boolean }) =>
      saveNotificationPrefs({ [v.channel]: { [v.key]: v.value } as Partial<ChannelPrefs> }),
    onMutate: async (v) => {
      await qc.cancelQueries({ queryKey: PROFILE })
      const prev = qc.getQueryData<Profile>(PROFILE)
      if (prev) qc.setQueryData<Profile>(PROFILE, { ...prev, notifications: { ...(prev.notifications ?? {}), [v.channel]: { ...(prev.notifications?.[v.channel] ?? {}), [v.key]: v.value } } })
      return { prev }
    },
    onError: (_e, _v, ctx) => { if (ctx?.prev) qc.setQueryData(PROFILE, ctx.prev) },
  })
}
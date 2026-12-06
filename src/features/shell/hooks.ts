import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { fetchMe, fetchNotifications, logout, markAllRead, markRead } from './api'

export const useMe = () => useQuery({ queryKey: ['auth', 'me'], queryFn: fetchMe, staleTime: 5 * 60 * 1000 })

export const useNotifications = () =>
  useQuery({ queryKey: ['notifications'], queryFn: fetchNotifications, refetchInterval: 60_000 })

export function useMarkRead() {
  const qc = useQueryClient()
  return useMutation({ mutationFn: markRead, onSuccess: () => qc.invalidateQueries({ queryKey: ['notifications'] }) })
}
export function useMarkAllRead() {
  const qc = useQueryClient()
  return useMutation({ mutationFn: markAllRead, onSuccess: () => qc.invalidateQueries({ queryKey: ['notifications'] }) })
}
export const useLogout = () => useMutation({ mutationFn: logout })

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { refreshAdminToken } from '@/lib/admin-api'
import { changeAdminPassword, fetchAdminProfile, updateAdminProfile } from './api'

export const useAdminProfile = () => useQuery({ queryKey: ['admin', 'me', 'profile'], queryFn: fetchAdminProfile })

export function useUpdateAdminProfile() {
  const qc = useQueryClient()
  return useMutation({ mutationFn: updateAdminProfile, onSuccess: () => qc.invalidateQueries({ queryKey: ['admin', 'me'] }) })
}

export function useChangeAdminPassword() {
  return useMutation({
    mutationFn: changeAdminPassword,
    onSuccess: (token) => {
      if (token) refreshAdminToken(token)
    },
  })
}

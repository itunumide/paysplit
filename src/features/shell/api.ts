import { api } from '@/api/client'

export interface Me { firstName: string; lastName: string; profileImageUrl: string | null }
export interface AppNotification { id: string; title: string; message: string; createdAt?: string; read: boolean }
export interface NotificationFeed { items: AppNotification[]; unreadCount: number }

export async function fetchMe(): Promise<Me> {
  const { data } = await api.get<any>('/auth/me')
  const u = data?.user ?? data
  return { firstName: u?.firstName ?? '', lastName: u?.lastName ?? '', profileImageUrl: u?.profileImageUrl ?? null }
}

export async function fetchNotifications(): Promise<NotificationFeed> {
  const { data } = await api.get<any>('/notifications', { params: { page: 1, limit: 8 } })
  const raw: any[] = Array.isArray(data) ? data : data?.items ?? data?.data ?? data?.notifications ?? []
  const items = raw.map((n): AppNotification => ({
    id: n.id,
    title: n.title ?? n.type ?? 'Notification',
    message: n.message ?? n.body ?? '',
    createdAt: n.createdAt,
    read: n.read ?? n.isRead ?? !!n.readAt,
  }))
  return { items, unreadCount: data?.unreadCount ?? items.filter((n) => !n.read).length }
}

export const markRead = async (id: string) => { await api.post(`/notifications/${id}/read`) }
export const markAllRead = async () => { await api.post('/notifications/read-all') }
export const logout = async () => { await api.post('/auth/logout') }
export const clearToken = () => localStorage.removeItem('token')

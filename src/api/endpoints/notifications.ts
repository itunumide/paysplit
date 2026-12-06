import { api } from "@/api/client";
import { list, num, pick, text } from "@/lib/pick";

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

// Swagger doesn't document the response body, so these readers try a few likely field names.
export async function getNotificationList(p: { page: number; limit: number; unreadOnly: boolean }) {
  const r = (await api.get<unknown>("/notifications", { params: { page: p.page, limit: p.limit, unreadOnly: p.unreadOnly || undefined } })).data;
  if (import.meta.env.DEV) console.debug("[api] notifications (page)", r);
  const items: NotificationItem[] = list(r, "items", "data", "notifications").map((n) => ({
    id: text(n, "id"),
    title: text(n, "title", "subject", "type"),
    message: text(n, "message", "body", "description"),
    read: pick(n, "read", "isRead") === true || !!text(n, "readAt"),
    createdAt: text(n, "createdAt", "date"),
  }));
  const total = num(r, "total", "meta.total", "pagination.total") || items.length;
  const pages = num(r, "totalPages", "meta.totalPages", "pagination.totalPages") || Math.max(1, Math.ceil(total / p.limit));
  return { items, total, pages, unreadCount: num(r, "unreadCount", "meta.unreadCount") };
}

export const markNotificationRead = (id: string) => api.post<unknown>(`/notifications/${id}/read`).then((r) => r.data);
export const markAllNotificationsRead = () => api.post<unknown>("/notifications/read-all").then((r) => r.data);
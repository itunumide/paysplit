import { useQuery } from "@tanstack/react-query";
import { getNotificationList } from "@/api/endpoints/notifications";

export const useNotificationList = (p: Parameters<typeof getNotificationList>[0]) =>
  useQuery({ queryKey: ["notifications", "list", p], queryFn: () => getNotificationList(p), placeholderData: (prev) => prev });

/** Unread count for the header bell (one tiny request, refreshed every minute). */
export const useUnreadCount = () =>
  useQuery({
    queryKey: ["notifications", "unread"],
    queryFn: async () => (await getNotificationList({ page: 1, limit: 1, unreadOnly: true })).unreadCount,
    refetchInterval: 60_000,
  });
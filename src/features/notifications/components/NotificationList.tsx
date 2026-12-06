import { useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { markAllNotificationsRead, markNotificationRead } from "@/api/endpoints/notifications";
import { useNotificationList } from "@/api/hooks/notifications";
import { Pagination } from "@/components/shared/Pagination";
import { Skeleton } from "@/components/shared/Skeleton";
import { Segmented } from "@/features/destinations/components/Toolbar";
import { formatTimestamp } from "@/lib/format";
import { cn } from "@/lib/utils";

interface NotificationListProps {
  compact?: boolean;
  onNotificationClick?: (notification: { id: string; read: boolean }) => void;
}

export function NotificationList({ compact = false, onNotificationClick }: NotificationListProps) {
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const [page, setPage] = useState(1);
  const { data, isPending, isError, isFetching, refetch } = useNotificationList({ page, limit: 10, unreadOnly: filter === "unread" });
  const items = data?.items ?? [];
  const refresh = () => void queryClient.invalidateQueries({ queryKey: ["notifications"] });

  const markOne = useMutation({ mutationFn: markNotificationRead, onSuccess: refresh });
  const markAll = useMutation({ mutationFn: markAllNotificationsRead, onSuccess: refresh });

  const handleNotificationClick = (notification: { id: string; read: boolean }) => {
    if (!notification.read) {
      markOne.mutate(notification.id);
    }
    if (onNotificationClick) {
      onNotificationClick(notification);
    }
  };

  if (compact) {
    return (
      <div className="space-y-2 max-h-[300px] overflow-y-auto">
        {isPending && (
          <div className="space-y-2 p-2" role="status" aria-label="Loading notifications">
            {[0, 1, 2].map((i) => <Skeleton key={i} className="h-12 w-full" />)}
          </div>
        )}
        {!isPending && isError && (
          <p role="alert" className="px-3 py-6 text-center text-xs text-red-600">
            Couldn&rsquo;t load. <button type="button" onClick={() => void refetch()} className="underline">Retry</button>
          </p>
        )}
        {!isPending && !isError && items.length === 0 && (
          <div className="px-3 py-6 text-center">
            <p className="font-medium text-slate-900">{filter === "unread" ? "All caught up" : "No notifications"}</p>
          </div>
        )}
        {items.length > 0 && (
          <ul className="divide-y divide-slate-100">
            {items.map((n) => (
              <li key={n.id}>
                <button
                  type="button"
                  onClick={() => handleNotificationClick({ id: n.id, read: n.read })}
                  aria-label={`${n.read ? "" : "Unread: "}${n.title || n.message}. ${n.read ? "" : "Press to mark as read."}`}
                  className="flex w-full items-start gap-2 px-3 py-2.5 text-left hover:bg-slate-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand"
                >
                  <span aria-hidden="true" className={cn("mt-1.5 size-2 shrink-0 rounded-full", n.read ? "bg-transparent" : "bg-brand")} />
                  <span className="min-w-0 flex-1">
                    {n.title && <span className={cn("block text-xs text-slate-900", !n.read && "font-semibold")}>{n.title}</span>}
                    <span className="block text-xs text-slate-600 truncate">{n.message}</span>
                    {n.createdAt && <span className="mt-0.5 block text-[11px] text-slate-500">{formatTimestamp(n.createdAt)}</span>}
                  </span>
                  {!n.read && <span className="shrink-0 rounded bg-sky-50 px-1.5 py-0.5 text-[10px] font-medium text-sky-700">Unread</span>}
                </button>
              </li>
            ))}
          </ul>
        )}
        {items.length > 0 && !compact && (
          <div className="pt-2 text-center">
            <Link to="/app/notifications" className="text-sm text-brand hover:underline">
              View all notifications
            </Link>
          </div>
        )}
      </div>
    );
  }

  return (
    <section aria-label="Notification list" className="rounded-3xl border border-slate-200 bg-slate-50 p-2">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Segmented
          label="Filter notifications"
          value={filter}
          onChange={(v) => { setFilter(v); setPage(1); }}
          options={[{ value: "all", label: "All" }, { value: "unread", label: "Unread" }]}
        />
        <button
          type="button"
          onClick={() => markAll.mutate()}
          disabled={markAll.isPending || (data?.unreadCount ?? 0) === 0}
          className="rounded-lg px-3 py-2 text-sm font-medium text-brand hover:bg-brand/5 focus-visible:outline-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:text-slate-400 disabled:hover:bg-transparent"
        >
          {markAll.isPending ? "Marking&hellip;" : "Mark all as read"}
        </button>
      </div>

      <div className={cn("rounded-2xl border border-slate-200 bg-white transition-opacity", isFetching && !isPending && "opacity-70")}>
        {isPending && (
          <div className="space-y-3 p-4" role="status" aria-label="Loading notifications">
            {[0, 1, 2].map((i) => <Skeleton key={i} className="h-14 w-full" />)}
          </div>
        )}
        {!isPending && isError && (
          <p role="alert" className="px-5 py-12 text-center text-sm text-red-600">
            Couldn&rsquo;t load notifications. <button type="button" onClick={() => void refetch()} className="underline">Retry</button>
          </p>
        )}
        {!isPending && !isError && items.length === 0 && (
          <div className="px-5 py-12 text-center">
            <p className="font-semibold text-slate-900">{filter === "unread" ? "You&rsquo;re all caught up" : "No notifications yet"}</p>
            <p className="mt-1 text-xs text-slate-500">Salary credits, splits and transfer updates will show up here.</p>
          </div>
        )}
        {items.length > 0 && (
          <ul className="divide-y divide-slate-100">
            {items.map((n) => (
              <li key={n.id}>
                <button
                  type="button"
                  onClick={() => handleNotificationClick({ id: n.id, read: n.read })}
                  aria-label={`${n.read ? "" : "Unread: "}${n.title || n.message}. ${n.read ? "" : "Press to mark as read."}`}
                  className="flex w-full items-start gap-3 px-5 py-4 text-left hover:bg-slate-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand"
                >
                  <span aria-hidden="true" className={cn("mt-1.5 size-2.5 shrink-0 rounded-full", n.read ? "bg-transparent" : "bg-brand")} />
                  <span className="min-w-0 flex-1">
                    {n.title && <span className={cn("block text-sm text-slate-900", !n.read && "font-semibold")}>{n.title}</span>}
                    <span className="block text-sm text-slate-600">{n.message}</span>
                    {n.createdAt && <span className="mt-1 block text-xs text-slate-500">{formatTimestamp(n.createdAt)}</span>}
                  </span>
                  {!n.read && <span className="shrink-0 rounded-md bg-sky-50 px-2 py-0.5 text-[11px] font-medium text-sky-700">Unread</span>}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="flex items-center justify-end px-4 py-4">
        <Pagination page={page} pages={data?.pages ?? 1} onChange={setPage} />
      </div>
    </section>
  );
}
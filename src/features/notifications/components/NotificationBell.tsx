import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Bell, X } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useUnreadCount } from "@/api/hooks/notifications";
import { NotificationList } from "./NotificationList";
import { markAllNotificationsRead } from "@/api/endpoints/notifications";

export function NotificationBell() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const { data: unreadCount = 0, refetch: refetchUnread } = useUnreadCount();
  const markAll = useMutation({ mutationFn: markAllNotificationsRead, onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["notifications"] }); refetchUnread(); } });

  const handleClose = () => setIsOpen(false);
  const handleMarkAllRead = () => { markAll.mutate(); handleClose(); };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ""}`}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        className="relative p-2 rounded-lg text-slate-500 hover:text-slate-700 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-brand"
      >
        <Bell size={20} aria-hidden="true" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-40" aria-hidden="true" onClick={handleClose}>
          <div className="absolute right-4 top-full z-50 mt-2 w-96 max-h-[60vh] rounded-2xl border border-slate-200 bg-white shadow-lg overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
              <h3 className="font-semibold text-slate-900">Notifications</h3>
              <div className="flex items-center gap-2">
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={handleMarkAllRead}
                    disabled={markAll.isPending}
                    className="text-xs text-brand hover:underline disabled:text-slate-400"
                  >
                    {markAll.isPending ? "Marking..." : "Mark all read"}
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleClose}
                  className="p-1 text-slate-400 hover:text-slate-600"
                  aria-label="Close notifications"
                >
                  <X size={18} aria-hidden="true" />
                </button>
              </div>
            </div>
            <NotificationList
              compact
              onNotificationClick={() => {
                handleClose();
                navigate(`/app/notifications`);
              }}
            />
            <div className="border-t border-slate-100 px-4 py-3 text-center">
              <Link
                to="/app/notifications"
                onClick={handleClose}
                className="text-sm font-medium text-brand hover:underline"
              >
                View all notifications
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
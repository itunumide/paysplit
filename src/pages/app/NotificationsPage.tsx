import { Link } from "react-router-dom";
import { NotificationList } from "@/features/notifications/components";

export default function NotificationsPage() {
  return (
    <main className="mx-auto max-w-[1440px] px-4 pb-12 pt-8 sm:px-8 lg:px-11">
      <h1 className="font-arimo text-[28px] text-slate-900">Notifications</h1>
      <nav aria-label="Breadcrumb" className="mt-1 text-xs text-slate-500">
        <Link to="/app" className="text-brand hover:underline">Dashboard</Link>
        <span aria-hidden="true"> / </span>
        <span>Notifications</span>
      </nav>

      <NotificationList />
    </main>
  );
}
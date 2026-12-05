import { useEffect, useRef, useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { Bell, ChevronDown, LogOut, Search } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useAdminMe } from "@/api/hooks/admin";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/auth.store";

const NAV = [
  { to: "/admin", label: "Overview", end: true },
  { to: "/admin/users", label: "Manage Users" },
  { to: "/admin/settings", label: "Settings" },
];

const tabClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    "relative flex h-full items-center px-1 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
    isActive
      ? "font-semibold text-slate-900 after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-brand"
      : "text-slate-600 hover:text-slate-900"
  );

const iconButton =
  "grid size-10 place-items-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-brand";

function AdminMenu() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const logout = useAuthStore((s) => s.logout);
  const me = useAdminMe();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const name = me.data?.firstName || "Admin";

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white pl-1.5 pr-3 text-sm text-slate-800 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-brand"
      >
        {me.data?.imageUrl ? (
          <img src={me.data.imageUrl} alt="" className="size-7 rounded-full object-cover" />
        ) : (
          <span className="grid size-7 place-items-center rounded-full bg-brand/15 text-xs font-semibold uppercase text-brand">{name.charAt(0)}</span>
        )}
        <span className="max-w-[110px] truncate">{name}</span>
        <ChevronDown size={14} aria-hidden="true" className="hidden text-slate-500 sm:block" />
      </button>
      {open && (
        <div role="menu" className="absolute right-0 top-12 z-30 w-44 rounded-xl border border-slate-200 bg-white p-1 shadow-lg">
          <button
            role="menuitem"
            type="button"
            onClick={() => {
              logout();
              queryClient.clear();
              navigate("/admin/login", { replace: true });
            }}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
          >
            <LogOut size={16} aria-hidden="true" /> Sign out
          </button>
        </div>
      )}
    </div>
  );
}

export function AdminShell() {
  return (
    <div className="min-h-screen bg-[#fafcff] font-sans text-slate-900">
      <header className="relative z-20 border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-4 sm:px-8 lg:px-11">
          <span className="flex items-center gap-2 text-[15px] font-medium text-slate-900">
            <svg width="26" height="26" viewBox="0 0 28 28" fill="none" aria-hidden="true">
              <rect width="28" height="28" rx="8" fill="#2ea6f7" />
              <path d="M4 20 20 4h4L8 24H6a2 2 0 0 1-2-2v-2Z" fill="#fff" opacity=".95" />
              <path d="M13 24 24 13v4a7 7 0 0 1-7 7h-4Z" fill="#fff" opacity=".55" />
            </svg>
            Paysplit
          </span>
          <nav aria-label="Admin" className="absolute left-1/2 hidden h-16 -translate-x-1/2 items-stretch gap-8 md:flex">
            {NAV.map((n) => (
              <NavLink key={n.to} to={n.to} end={n.end} className={tabClass}>{n.label}</NavLink>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <button type="button" aria-label="Search" className={iconButton}><Search size={18} aria-hidden="true" /></button>
            <button type="button" aria-label="Notifications" className={iconButton}><Bell size={18} aria-hidden="true" /></button>
            <AdminMenu />
          </div>
        </div>
        <nav aria-label="Admin" className="flex h-11 items-stretch gap-6 overflow-x-auto border-t border-slate-100 px-4 md:hidden">
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end} className={tabClass}>{n.label}</NavLink>
          ))}
        </nav>
      </header>
      <Outlet />
    </div>
  );
}
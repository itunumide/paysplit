import { Outlet } from "react-router-dom"

export function AppShell() {
  return (
    <div className="flex h-screen">
      <aside className="w-64 shrink-0 border-r">Sidebar</aside>
      <main className="flex-1 overflow-auto p-4"><Outlet /></main>
    </div>
  )
}

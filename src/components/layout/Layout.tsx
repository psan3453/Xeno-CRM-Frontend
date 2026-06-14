import { Outlet } from "react-router-dom";
import { Sidebar } from "./Sidebar";

export function Layout() {
  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <main className="flex-1 overflow-y-auto bg-slate-50/50">
        <div className="mx-auto h-full max-w-7xl p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

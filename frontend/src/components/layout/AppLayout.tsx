import { Outlet, NavLink, useNavigate } from "react-router-dom";
import { MessageSquare, Search, History, Upload, LayoutDashboard, BarChart3, LogOut, Database, User, ChevronRight } from "lucide-react";
import { useAuthStore } from "@/store/authStore";
import { cn } from "@/utils/cn";
import toast from "react-hot-toast";

const NAV = [
  { to:"/chat",       icon:MessageSquare,   label:"Chat" },
  { to:"/query",      icon:Search,          label:"SQL Query" },
  { to:"/history",    icon:History,         label:"History" },
  { to:"/upload",     icon:Upload,          label:"Upload Data" },
  { to:"/dashboards", icon:LayoutDashboard, label:"Dashboards" },
  { to:"/analytics",  icon:BarChart3,       label:"Analytics" },
];

export default function AppLayout() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const handleLogout = () => { logout(); toast.success("Logged out"); navigate("/login"); };

  return (
    <div className="flex h-screen bg-gray-950 overflow-hidden">
      <aside className="w-60 flex flex-col bg-slate-900 border-r border-slate-800 shrink-0">
        <div className="flex items-center gap-3 px-4 py-5 border-b border-slate-800">
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center shrink-0">
            <Database className="w-4 h-4 text-white" />
          </div>
          <div>
            <p className="text-sm font-semibold text-white">AI SQL Analyst</p>
            <p className="text-xs text-slate-500">v1.0.0</p>
          </div>
        </div>

        <nav className="flex-1 px-2 py-3 space-y-0.5 overflow-y-auto">
          {NAV.map(({ to, icon: Icon, label }) => (
            <NavLink key={to} to={to} className={({ isActive }) => cn(
              "flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors group",
              isActive ? "bg-blue-600/20 text-blue-400 font-medium" : "text-slate-400 hover:text-slate-100 hover:bg-slate-800"
            )}>
              <Icon className="w-4 h-4 shrink-0" />
              <span className="flex-1">{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-slate-800 p-3 space-y-1">
          <div className="flex items-center gap-2 px-2 py-1.5">
            <div className="w-7 h-7 rounded-full bg-blue-700 flex items-center justify-center shrink-0">
              <User className="w-3.5 h-3.5 text-blue-200" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium text-slate-200 truncate">{user?.name}</p>
              <p className="text-xs text-slate-500 truncate">{user?.email}</p>
            </div>
          </div>
          <button onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-1.5 text-sm text-red-400 hover:text-red-300 hover:bg-red-900/20 rounded-lg transition-colors">
            <LogOut className="w-4 h-4" /> Sign out
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
}

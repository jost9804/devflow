import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, Kanban, List, Sparkles, Users, LogOut, Zap, Layers,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAuthStore } from '@/store/useAuthStore'

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/board', icon: Kanban, label: 'Board' },
  { to: '/tasks', icon: List, label: 'Tasks' },
  { to: '/projects', icon: Layers, label: 'Proyectos' },
  { to: '/generate', icon: Sparkles, label: 'Generate' },
  { to: '/team', icon: Users, label: 'Team' },
]

export function Sidebar() {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <aside className="w-56 shrink-0 h-full flex flex-col bg-[#111113] border-r border-[#2a2a2d]">
      {/* Logo */}
      <div className="flex items-center gap-2 px-4 py-5 border-b border-[#2a2a2d]">
        <div className="w-7 h-7 rounded-lg bg-indigo-500 flex items-center justify-center">
          <Zap className="w-4 h-4 text-white" />
        </div>
        <span className="font-semibold text-sm text-zinc-100 tracking-tight">SprintBoard</span>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-2 py-3 space-y-0.5">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors',
                isActive
                  ? 'bg-indigo-500/15 text-indigo-400 font-medium'
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-white/5'
              )
            }
          >
            <Icon className="w-4 h-4" />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* User */}
      <div className="px-3 py-3 border-t border-[#2a2a2d]">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-7 h-7 rounded-full bg-indigo-500/30 flex items-center justify-center text-indigo-400 text-xs font-semibold">
            {user?.name?.[0] ?? 'J'}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-zinc-200 truncate">{user?.name}</p>
            <p className="text-[10px] text-zinc-500 truncate">{user?.role}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 px-2 py-1.5 w-full text-xs text-zinc-500 hover:text-zinc-300 hover:bg-white/5 rounded-md transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" />
          Sign out
        </button>
      </div>
    </aside>
  )
}

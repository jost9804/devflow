import { useLocation, useNavigate } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { NotificationBell } from './NotificationBell'

const PAGE_TITLES: Record<string, string> = {
  '/': 'Dashboard',
  '/board': 'Board',
  '/tasks': 'Tasks',
  '/generate': 'Generate with AI',
  '/team': 'Team',
}

export function Header() {
  const location = useLocation()
  const navigate = useNavigate()
  const title = PAGE_TITLES[location.pathname] || 'SprintBoard'
  const showNewTask = ['/board', '/tasks', '/'].includes(location.pathname)

  return (
    <header className="h-12 flex items-center justify-between px-6 border-b border-[#2a2a2d] bg-[#0a0a0b] shrink-0">
      <h1 className="text-sm font-semibold text-zinc-200">{title}</h1>
      <div className="flex items-center gap-2">
        <NotificationBell />
        {showNewTask && (
          <Button
            size="sm"
            className="h-7 px-3 bg-indigo-500 hover:bg-indigo-600 text-white text-xs gap-1"
            onClick={() => navigate('/generate')}
          >
            <Plus className="w-3.5 h-3.5" />
            New Task
          </Button>
        )}
      </div>
    </header>
  )
}

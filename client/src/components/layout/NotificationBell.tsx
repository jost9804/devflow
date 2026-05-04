import { Bell } from 'lucide-react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu'
import api from '@/lib/api'
import { useNotificationStore } from '@/store/useNotificationStore'
import { timeAgo } from '@/lib/utils'
import type { Notification } from '@/types'

export function NotificationBell() {
  const { notifications, setNotifications, markAllRead, unreadCount } = useNotificationStore()
  const qc = useQueryClient()

  useQuery({
    queryKey: ['notifications'],
    queryFn: async () => {
      const { data } = await api.get<Notification[]>('/api/notifications')
      setNotifications(data)
      return data
    },
    refetchInterval: 30000,
  })

  const markAll = useMutation({
    mutationFn: () => api.patch('/api/notifications/read-all'),
    onSuccess: () => {
      markAllRead()
      qc.invalidateQueries({ queryKey: ['notifications'] })
    },
  })

  const count = unreadCount()

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="relative p-1.5 rounded-md text-zinc-400 hover:text-zinc-200 hover:bg-white/5 transition-colors outline-none">
        <Bell className="w-4 h-4" />
        {count > 0 && (
          <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-indigo-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
            {count > 9 ? '9+' : count}
          </span>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80 bg-[#18181b] border-[#2a2a2d] text-zinc-200 p-0">
        <div className="flex items-center justify-between px-3 py-2 border-b border-[#2a2a2d]">
          <span className="text-sm font-medium">Notifications</span>
          {count > 0 && (
            <button
              onClick={() => markAll.mutate()}
              className="text-xs text-indigo-400 hover:text-indigo-300"
            >
              Mark all read
            </button>
          )}
        </div>
        {notifications.length === 0 ? (
          <div className="px-3 py-6 text-center text-zinc-500 text-sm">No notifications</div>
        ) : (
          notifications.slice(0, 8).map(n => (
            <DropdownMenuItem key={n.id} className="flex flex-col items-start gap-0.5 px-3 py-2 cursor-default focus:bg-white/5">
              <div className="flex items-center gap-2 w-full">
                {!n.read && <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 shrink-0" />}
                <span className={`text-xs ${n.read ? 'text-zinc-400' : 'text-zinc-200'}`}>{n.message}</span>
              </div>
              <span className="text-[10px] text-zinc-500 pl-3.5">{timeAgo(n.createdAt)}</span>
            </DropdownMenuItem>
          ))
        )}
        {notifications.length > 8 && (
          <>
            <DropdownMenuSeparator className="bg-[#2a2a2d]" />
            <div className="px-3 py-1.5 text-center text-xs text-zinc-500">+{notifications.length - 8} more</div>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

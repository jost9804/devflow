import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Search, Trash2 } from 'lucide-react'
import api from '@/lib/api'
import type { Task } from '@/types'
import { PriorityBadge } from '@/components/tasks/PriorityBadge'
import { Input } from '@/components/ui/input'
import { STATUS_COLORS, STATUS_LABELS, TECH_COLORS, timeAgo } from '@/lib/utils'
import { Skeleton } from '@/components/ui/skeleton'

export function TasksPage() {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')

  const qc = useQueryClient()

  const { data: tasks = [], isLoading } = useQuery<Task[]>({
    queryKey: ['tasks', statusFilter],
    queryFn: async () => {
      const params = statusFilter ? `?status=${statusFilter}` : ''
      const { data } = await api.get(`/api/tasks${params}`)
      return data
    },
  })

  const deleteTask = useMutation({
    mutationFn: (id: string) => api.delete(`/api/tasks/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['tasks'] }),
  })

  const filtered = tasks.filter(t =>
    search ? t.title.toLowerCase().includes(search.toLowerCase()) : true
  )

  return (
    <div className="flex flex-col h-full">
      {/* Toolbar */}
      <div className="flex items-center gap-3 px-6 py-3 border-b border-[#2a2a2d]">
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-500" />
          <Input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search tasks..."
            className="pl-8 h-8 w-56 bg-[#1a1a1d] border-[#2a2a2d] text-zinc-200 placeholder:text-zinc-600 text-sm"
          />
        </div>
        <div className="flex gap-1">
          {['', 'BACKLOG', 'IN_PROGRESS', 'IN_REVIEW', 'DONE'].map(s => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`text-xs px-2.5 py-1 rounded-md transition-colors ${
                statusFilter === s
                  ? 'bg-indigo-500/20 text-indigo-400'
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-white/5'
              }`}
            >
              {s ? STATUS_LABELS[s] : 'All'}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-auto">
        {isLoading ? (
          <div className="p-6 space-y-2">
            {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-12 bg-[#1a1a1d] rounded-lg" />)}
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#2a2a2d]">
                {['Title', 'Status', 'Priority', 'Tech', 'Assignee', 'Est.', 'Updated', ''].map(h => (
                  <th key={h} className="text-left text-xs font-medium text-zinc-500 px-4 py-3 first:pl-6">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(task => (
                <tr key={task.id} className="group border-b border-[#2a2a2d]/50 hover:bg-white/2 transition-colors">
                  <td className="px-4 py-3 pl-6 max-w-xs">
                    <Link to={`/tasks/${task.id}`} className="text-zinc-200 hover:text-indigo-400 transition-colors font-medium line-clamp-1">
                      {task.title}
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${STATUS_COLORS[task.status]}`}>
                      {STATUS_LABELS[task.status]}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <PriorityBadge priority={task.priority} />
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${TECH_COLORS[task.technology]}`}>
                      {task.technology}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-zinc-400">
                    {task.assignee?.name ?? <span className="text-zinc-600">—</span>}
                  </td>
                  <td className="px-4 py-3 text-xs text-zinc-400">{task.estimatedHours}h</td>
                  <td className="px-4 py-3 text-xs text-zinc-500">{timeAgo(task.updatedAt)}</td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => {
                        if (confirm(`¿Eliminar "${task.title}"?`)) deleteTask.mutate(task.id)
                      }}
                      disabled={deleteTask.isPending}
                      className="p-1.5 rounded-md text-zinc-600 hover:text-red-400 hover:bg-red-500/10 transition-colors opacity-0 group-hover:opacity-100"
                      title="Eliminar tarea"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={8} className="text-center py-12 text-zinc-500 text-sm">No tasks found</td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}

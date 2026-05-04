import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { DragDropContext, type DropResult } from '@hello-pangea/dnd'
import { Filter } from 'lucide-react'
import api from '@/lib/api'
import type { Task, TaskStatus } from '@/types'
import { KanbanColumn } from '@/components/board/KanbanColumn'
import { Skeleton } from '@/components/ui/skeleton'

const COLUMNS: { id: TaskStatus; title: string; color: string }[] = [
  { id: 'BACKLOG', title: 'Backlog', color: 'bg-zinc-500' },
  { id: 'IN_PROGRESS', title: 'In Progress', color: 'bg-blue-500' },
  { id: 'IN_REVIEW', title: 'In Review', color: 'bg-amber-500' },
  { id: 'DONE', title: 'Done', color: 'bg-green-500' },
]

export function BoardPage() {
  const qc = useQueryClient()
  const [techFilter, setTechFilter] = useState('')

  const { data: tasks = [], isLoading } = useQuery<Task[]>({
    queryKey: ['tasks', techFilter],
    queryFn: async () => {
      const params = techFilter ? `?technology=${techFilter}` : ''
      const { data } = await api.get(`/api/tasks${params}`)
      return data
    },
  })

  const updateStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: TaskStatus }) =>
      api.patch(`/api/tasks/${id}`, { status }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['tasks'] }),
  })

  function onDragEnd(result: DropResult) {
    if (!result.destination) return
    const newStatus = result.destination.droppableId as TaskStatus
    const taskId = result.draggableId
    const task = tasks.find(t => t.id === taskId)
    if (task?.status === newStatus) return
    updateStatus.mutate({ id: taskId, status: newStatus })
  }

  const tasksByStatus = COLUMNS.reduce<Record<string, Task[]>>((acc, col) => {
    acc[col.id] = tasks.filter(t => t.status === col.id)
    return acc
  }, {})

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="flex gap-4">
          {COLUMNS.map(col => (
            <div key={col.id} className="w-72">
              <Skeleton className="h-5 w-24 mb-3 bg-[#1a1a1d]" />
              <div className="space-y-2">
                {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-24 bg-[#1a1a1d] rounded-lg" />)}
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full">
      {/* Toolbar */}
      <div className="flex items-center gap-3 px-6 py-3 border-b border-[#2a2a2d]">
        <Filter className="w-3.5 h-3.5 text-zinc-500" />
        <span className="text-xs text-zinc-500">Filter by tech:</span>
        {['', 'REACT', 'ANGULAR'].map(tech => (
          <button
            key={tech}
            onClick={() => setTechFilter(tech)}
            className={`text-xs px-2.5 py-1 rounded-md transition-colors ${
              techFilter === tech
                ? 'bg-indigo-500/20 text-indigo-400'
                : 'text-zinc-400 hover:text-zinc-200 hover:bg-white/5'
            }`}
          >
            {tech || 'All'}
          </button>
        ))}
      </div>

      {/* Board */}
      <div className="flex-1 overflow-x-auto p-6">
        <DragDropContext onDragEnd={onDragEnd}>
          <div className="flex gap-5 h-full">
            {COLUMNS.map(col => (
              <KanbanColumn
                key={col.id}
                id={col.id}
                title={col.title}
                color={col.color}
                tasks={tasksByStatus[col.id] || []}
              />
            ))}
          </div>
        </DragDropContext>
      </div>
    </div>
  )
}

import { Droppable } from '@hello-pangea/dnd'
import { TaskCard } from './TaskCard'
import type { Task, TaskStatus } from '@/types'

interface Props {
  id: TaskStatus
  title: string
  color: string
  tasks: Task[]
}

export function KanbanColumn({ id, title, color, tasks }: Props) {
  return (
    <div className="flex flex-col w-72 shrink-0">
      {/* Header */}
      <div className="flex items-center gap-2 mb-3 px-1">
        <span className={`w-2 h-2 rounded-full ${color}`} />
        <span className="text-xs font-semibold text-zinc-300 uppercase tracking-wider">{title}</span>
        <span className="ml-auto text-xs text-zinc-500 bg-[#1a1a1d] px-1.5 py-0.5 rounded-full">
          {tasks.length}
        </span>
      </div>

      {/* Drop zone */}
      <Droppable droppableId={id}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className={`flex-1 space-y-2 min-h-32 rounded-lg p-2 transition-colors ${
              snapshot.isDraggingOver ? 'bg-indigo-500/5 ring-1 ring-indigo-500/20' : 'bg-transparent'
            }`}
          >
            {tasks.map((task, index) => (
              <TaskCard key={task.id} task={task} index={index} />
            ))}
            {provided.placeholder}
          </div>
        )}
      </Droppable>
    </div>
  )
}

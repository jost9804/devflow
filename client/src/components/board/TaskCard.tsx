import { Link } from 'react-router-dom'
import { Draggable } from '@hello-pangea/dnd'
import { Clock, Sparkles } from 'lucide-react'
import { PriorityBadge } from '@/components/tasks/PriorityBadge'
import { TECH_COLORS } from '@/lib/utils'
import type { Task } from '@/types'

interface Props {
  task: Task
  index: number
}

export function TaskCard({ task, index }: Props) {
  return (
    <Draggable draggableId={task.id} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          className={`bg-[#1a1a1d] border rounded-lg p-3 cursor-grab active:cursor-grabbing transition-all ${
            snapshot.isDragging
              ? 'border-indigo-500/50 shadow-lg shadow-black/30 rotate-1'
              : 'border-[#2a2a2d] hover:border-[#3a3a3d]'
          }`}
        >
          {/* Title */}
          <Link to={`/tasks/${task.id}`} onClick={e => e.stopPropagation()}>
            <p className="text-sm text-zinc-200 font-medium leading-snug hover:text-indigo-300 transition-colors line-clamp-2">
              {task.title}
            </p>
          </Link>

          {/* Badges */}
          <div className="flex items-center flex-wrap gap-1.5 mt-2.5">
            <PriorityBadge priority={task.priority} />
            <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${TECH_COLORS[task.technology]}`}>
              {task.technology}
            </span>
            {task.isAIGenerated && (
              <span className="text-[10px] px-1.5 py-0.5 rounded font-medium bg-purple-500/20 text-purple-400 flex items-center gap-0.5">
                <Sparkles className="w-2.5 h-2.5" />
                AI
              </span>
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between mt-2.5">
            <div className="flex items-center gap-1 text-zinc-500">
              <Clock className="w-3 h-3" />
              <span className="text-[10px]">{task.estimatedHours}h</span>
              <span className="text-[10px] ml-1 bg-zinc-700/50 px-1 py-0.5 rounded">{task.storyPoints}sp</span>
            </div>
            {task.assignee ? (
              <div
                className="w-5 h-5 rounded-full bg-indigo-500/30 flex items-center justify-center text-indigo-400 text-[9px] font-semibold"
                title={task.assignee.name}
              >
                {task.assignee.name[0]}
              </div>
            ) : (
              <div className="w-5 h-5 rounded-full border border-dashed border-zinc-600" title="Unassigned" />
            )}
          </div>
        </div>
      )}
    </Draggable>
  )
}

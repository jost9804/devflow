import { Link } from 'react-router-dom'
import { timeAgo, STATUS_COLORS, STATUS_LABELS, TECH_COLORS } from '@/lib/utils'
import type { Task } from '@/types'

interface Props {
  tasks: Task[]
}

export function RecentActivity({ tasks }: Props) {
  return (
    <div className="bg-[#111113] border border-[#2a2a2d] rounded-xl p-5">
      <h3 className="text-sm font-medium text-zinc-300 mb-4">Recent Activity</h3>
      <div className="space-y-3">
        {tasks.map(task => (
          <Link
            key={task.id}
            to={`/tasks/${task.id}`}
            className="flex items-start gap-3 group"
          >
            <div className="w-1.5 h-1.5 rounded-full bg-indigo-400 mt-2 shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="text-sm text-zinc-300 group-hover:text-zinc-100 truncate transition-colors">
                {task.title}
              </p>
              <div className="flex items-center gap-2 mt-1">
                <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${STATUS_COLORS[task.status]}`}>
                  {STATUS_LABELS[task.status]}
                </span>
                <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${TECH_COLORS[task.technology]}`}>
                  {task.technology}
                </span>
                <span className="text-[10px] text-zinc-500">{timeAgo(task.updatedAt)}</span>
              </div>
            </div>
            {task.assignee && (
              <div className="w-6 h-6 rounded-full bg-indigo-500/30 flex items-center justify-center text-indigo-400 text-[10px] font-semibold shrink-0">
                {task.assignee.name[0]}
              </div>
            )}
          </Link>
        ))}
      </div>
    </div>
  )
}

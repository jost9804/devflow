import { useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { ChevronLeft, Sparkles, Clock, Send, Trash2 } from 'lucide-react'
import api from '@/lib/api'
import type { Task, TaskStatus, Priority, User } from '@/types'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Skeleton } from '@/components/ui/skeleton'
import { STATUS_LABELS, TECH_COLORS, timeAgo, formatDate } from '@/lib/utils'
import { useAuthStore } from '@/store/useAuthStore'

const STATUSES: TaskStatus[] = ['BACKLOG', 'IN_PROGRESS', 'IN_REVIEW', 'DONE']
const PRIORITIES: Priority[] = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']

export function TaskDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const qc = useQueryClient()
  const { user } = useAuthStore()
  const [comment, setComment] = useState('')

  const { data: task, isLoading } = useQuery<Task>({
    queryKey: ['task', id],
    queryFn: async () => {
      const { data } = await api.get(`/api/tasks/${id}`)
      return data
    },
  })

  const { data: users = [] } = useQuery<User[]>({
    queryKey: ['users'],
    queryFn: async () => {
      const { data } = await api.get('/api/users')
      return data
    },
  })

  const updateTask = useMutation({
    mutationFn: (patch: Partial<Task>) => api.patch(`/api/tasks/${id}`, patch),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['task', id] })
      qc.invalidateQueries({ queryKey: ['tasks'] })
    },
  })

  const addComment = useMutation({
    mutationFn: () => api.post(`/api/tasks/${id}/comments`, { content: comment }),
    onSuccess: () => {
      setComment('')
      qc.invalidateQueries({ queryKey: ['task', id] })
    },
  })

  const deleteTask = useMutation({
    mutationFn: () => api.delete(`/api/tasks/${id}`),
    onSuccess: () => navigate('/tasks'),
  })

  if (isLoading) {
    return (
      <div className="p-6 max-w-5xl mx-auto">
        <Skeleton className="h-4 w-32 mb-6 bg-[#1a1a1d]" />
        <div className="flex gap-6">
          <div className="flex-1 space-y-4">
            <Skeleton className="h-8 bg-[#1a1a1d] rounded-lg" />
            <Skeleton className="h-40 bg-[#1a1a1d] rounded-lg" />
          </div>
          <Skeleton className="w-64 h-80 bg-[#1a1a1d] rounded-xl" />
        </div>
      </div>
    )
  }

  if (!task) return null

  const criteriaList = task.acceptanceCriteria
    .split('\n')
    .filter(l => l.trim())
    .map(l => l.replace(/^\d+\.\s*/, ''))

  return (
    <div className="flex flex-col h-full overflow-auto">
      <div className="p-6 max-w-5xl mx-auto w-full">
        {/* Breadcrumb */}
        <Link to="/tasks" className="inline-flex items-center gap-1.5 text-xs text-zinc-500 hover:text-zinc-300 mb-5 transition-colors">
          <ChevronLeft className="w-3.5 h-3.5" />
          Tasks
        </Link>

        <div className="flex gap-6">
          {/* Main content */}
          <div className="flex-1 min-w-0 space-y-5">
            {/* Title + AI badge */}
            <div className="flex items-start gap-2">
              <h2 className="text-xl font-semibold text-zinc-100 leading-snug flex-1">{task.title}</h2>
              {task.isAIGenerated && (
                <span className="inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-400 border border-purple-500/30 shrink-0 mt-1">
                  <Sparkles className="w-2.5 h-2.5" />
                  AI Generated
                </span>
              )}
            </div>

            {/* Description */}
            <div className="bg-[#111113] border border-[#2a2a2d] rounded-xl p-5">
              <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wide mb-3">Description</h3>
              <p className="text-sm text-zinc-300 leading-relaxed whitespace-pre-line">{task.description}</p>
            </div>

            {/* Acceptance Criteria */}
            <div className="bg-[#111113] border border-[#2a2a2d] rounded-xl p-5">
              <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wide mb-3">Acceptance Criteria</h3>
              <ul className="space-y-2">
                {criteriaList.map((criterion, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <span className="w-4 h-4 rounded border border-[#3a3a3d] bg-[#1a1a1d] flex items-center justify-center shrink-0 mt-0.5 text-[9px] text-zinc-500 font-bold">
                      {i + 1}
                    </span>
                    <span className="text-sm text-zinc-300">{criterion}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Technical Notes */}
            {task.technicalNotes && (
              <div className="bg-[#111113] border border-[#2a2a2d] rounded-xl p-5">
                <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wide mb-3">Technical Notes</h3>
                <p className="text-sm text-zinc-300 leading-relaxed font-mono bg-[#0d0d0f] rounded-lg p-3 border border-[#2a2a2d]">
                  {task.technicalNotes}
                </p>
              </div>
            )}

            {/* Comments */}
            <div className="bg-[#111113] border border-[#2a2a2d] rounded-xl p-5">
              <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wide mb-4">
                Comments ({task.comments?.length ?? 0})
              </h3>
              <div className="space-y-3 mb-4">
                {task.comments?.map(c => (
                  <div key={c.id} className="flex gap-2.5">
                    <div className="w-6 h-6 rounded-full bg-indigo-500/30 flex items-center justify-center text-indigo-400 text-[10px] font-semibold shrink-0">
                      {c.author?.name?.[0] ?? '?'}
                    </div>
                    <div className="flex-1 bg-[#1a1a1d] rounded-lg p-2.5">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-medium text-zinc-300">{c.author?.name}</span>
                        <span className="text-[10px] text-zinc-500">{timeAgo(c.createdAt)}</span>
                      </div>
                      <p className="text-sm text-zinc-300">{c.content}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <Textarea
                  value={comment}
                  onChange={e => setComment(e.target.value)}
                  placeholder="Add a comment..."
                  className="bg-[#1a1a1d] border-[#2a2a2d] text-zinc-200 placeholder:text-zinc-600 text-sm resize-none min-h-[60px]"
                  onKeyDown={e => {
                    if (e.key === 'Enter' && e.metaKey && comment.trim()) addComment.mutate()
                  }}
                />
                <Button
                  size="sm"
                  onClick={() => addComment.mutate()}
                  disabled={!comment.trim() || addComment.isPending}
                  className="bg-indigo-500 hover:bg-indigo-600 text-white self-end h-8"
                >
                  <Send className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>
          </div>

          {/* Sidebar metadata */}
          <div className="w-60 shrink-0 space-y-3">
            {/* Status */}
            <div className="bg-[#111113] border border-[#2a2a2d] rounded-xl p-4 space-y-4">
              <div>
                <label className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wide block mb-1.5">Status</label>
                <select
                  value={task.status}
                  onChange={e => updateTask.mutate({ status: e.target.value as TaskStatus })}
                  className="w-full bg-[#1a1a1d] border border-[#2a2a2d] rounded-md px-2 py-1.5 text-sm text-zinc-200 focus:outline-none focus:ring-1 focus:ring-indigo-500/50"
                >
                  {STATUSES.map(s => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
                </select>
              </div>
              <div>
                <label className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wide block mb-1.5">Priority</label>
                <select
                  value={task.priority}
                  onChange={e => updateTask.mutate({ priority: e.target.value as Priority })}
                  className="w-full bg-[#1a1a1d] border border-[#2a2a2d] rounded-md px-2 py-1.5 text-sm text-zinc-200 focus:outline-none focus:ring-1 focus:ring-indigo-500/50"
                >
                  {PRIORITIES.map(p => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
              <div>
                <label className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wide block mb-1.5">Assignee</label>
                <select
                  value={task.assigneeId ?? ''}
                  onChange={e => updateTask.mutate({ assigneeId: e.target.value || undefined })}
                  className="w-full bg-[#1a1a1d] border border-[#2a2a2d] rounded-md px-2 py-1.5 text-sm text-zinc-200 focus:outline-none focus:ring-1 focus:ring-indigo-500/50"
                >
                  <option value="">Unassigned</option>
                  {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                </select>
              </div>
            </div>

            {/* Metadata */}
            <div className="bg-[#111113] border border-[#2a2a2d] rounded-xl p-4 space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-[10px] text-zinc-500">Technology</span>
                <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${TECH_COLORS[task.technology]}`}>
                  {task.technology}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[10px] text-zinc-500">Estimate</span>
                <span className="text-xs text-zinc-300 flex items-center gap-1">
                  <Clock className="w-3 h-3" />{task.estimatedHours}h
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[10px] text-zinc-500">Story Points</span>
                <span className="text-xs text-zinc-300 bg-zinc-700/50 px-1.5 py-0.5 rounded">{task.storyPoints}sp</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[10px] text-zinc-500">Created by</span>
                <span className="text-xs text-zinc-300">{task.createdBy?.name}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[10px] text-zinc-500">Created</span>
                <span className="text-xs text-zinc-400">{formatDate(task.createdAt)}</span>
              </div>
            </div>

            {/* Danger zone */}
            {user?.role === 'ADMIN' && (
              <Button
                variant="destructive"
                size="sm"
                className="w-full h-8 text-xs"
                onClick={() => {
                  if (confirm('Delete this task?')) deleteTask.mutate()
                }}
              >
                <Trash2 className="w-3.5 h-3.5 mr-1.5" />
                Delete Task
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

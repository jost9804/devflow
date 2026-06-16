import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import {
  Plus, GitBranch as Github, Layers, CheckSquare, ChevronRight,
  ExternalLink, GitCommit, X, Loader2, Trash2,
} from 'lucide-react'
import api from '@/lib/api'
import type { Project, GitHubCommit, Task } from '@/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Skeleton } from '@/components/ui/skeleton'
import { timeAgo, formatDate } from '@/lib/utils'

const COLOR_OPTIONS = [
  '#6366f1', '#8b5cf6', '#ec4899', '#ef4444',
  '#f59e0b', '#10b981', '#06b6d4', '#3b82f6',
]

interface Activity {
  doneTasks: (Task & { assignee?: { name: string } | null })[]
  commits: GitHubCommit[]
}

function CreateProjectModal({ onClose }: { onClose: () => void }) {
  const qc = useQueryClient()
  const [form, setForm] = useState({
    name: '', description: '', techStack: '', githubRepo: '', color: '#6366f1',
  })

  const create = useMutation({
    mutationFn: () => api.post('/api/projects', form),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['projects'] })
      onClose()
    },
  })

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div
        className="bg-[#111113] border border-[#2a2a2d] rounded-2xl p-6 w-full max-w-md"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-base font-semibold text-zinc-100">Nuevo proyecto</h2>
          <button onClick={onClose} className="text-zinc-500 hover:text-zinc-300">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="text-xs font-medium text-zinc-400 block mb-1.5">Nombre *</label>
            <Input
              value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              placeholder="Ej: E-commerce Tienda Online"
              className="bg-[#1a1a1d] border-[#2a2a2d] text-zinc-200 placeholder:text-zinc-600 h-9"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-zinc-400 block mb-1.5">Descripción</label>
            <Textarea
              value={form.description}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              placeholder="¿Qué es este proyecto? ¿Cuál es su objetivo?"
              className="bg-[#1a1a1d] border-[#2a2a2d] text-zinc-200 placeholder:text-zinc-600 resize-none h-20 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-zinc-400 block mb-1.5">Stack tecnológico</label>
            <Input
              value={form.techStack}
              onChange={e => setForm(f => ({ ...f, techStack: e.target.value }))}
              placeholder="Ej: React, Node.js, PostgreSQL, Tailwind CSS"
              className="bg-[#1a1a1d] border-[#2a2a2d] text-zinc-200 placeholder:text-zinc-600 h-9"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-zinc-400 block mb-1.5 flex items-center gap-1.5">
              <Github className="w-3.5 h-3.5" /> Repositorio GitHub
            </label>
            <Input
              value={form.githubRepo}
              onChange={e => setForm(f => ({ ...f, githubRepo: e.target.value }))}
              placeholder="https://github.com/usuario/repositorio"
              className="bg-[#1a1a1d] border-[#2a2a2d] text-zinc-200 placeholder:text-zinc-600 h-9"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-zinc-400 block mb-2">Color</label>
            <div className="flex gap-2">
              {COLOR_OPTIONS.map(c => (
                <button
                  key={c}
                  onClick={() => setForm(f => ({ ...f, color: c }))}
                  className={`w-6 h-6 rounded-full transition-transform ${form.color === c ? 'scale-125 ring-2 ring-white/30' : 'hover:scale-110'}`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="flex gap-2 mt-6">
          <Button
            onClick={() => create.mutate()}
            disabled={!form.name.trim() || create.isPending}
            className="flex-1 bg-indigo-500 hover:bg-indigo-600 text-white"
          >
            {create.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Crear proyecto'}
          </Button>
          <Button variant="ghost" onClick={onClose} className="text-zinc-400">Cancelar</Button>
        </div>
      </div>
    </div>
  )
}

function ProjectActivity({ projectId }: { projectId: string }) {
  const { data, isLoading } = useQuery<Activity>({
    queryKey: ['project-activity', projectId],
    queryFn: async () => (await api.get(`/api/projects/${projectId}/activity`)).data,
  })

  if (isLoading) return <Skeleton className="h-24 bg-[#1a1a1d] rounded-lg" />

  return (
    <div className="mt-4 space-y-3">
      {data?.doneTasks.length === 0 && data?.commits.length === 0 && (
        <p className="text-xs text-zinc-600">Sin actividad aún</p>
      )}

      {data?.doneTasks.slice(0, 1).map(task => (
        <Link
          key={task.id}
          to={`/tasks/${task.id}`}
          className="flex items-start gap-2 group"
        >
          <CheckSquare className="w-3.5 h-3.5 text-green-400 mt-0.5 shrink-0" />
          <div>
            <p className="text-xs text-zinc-300 group-hover:text-indigo-400 transition-colors leading-snug line-clamp-1">
              {task.title}
            </p>
            <p className="text-[10px] text-zinc-500">{timeAgo(task.updatedAt)}</p>
          </div>
        </Link>
      ))}

      {data?.commits.slice(0, 2).map(commit => (
        <a
          key={commit.sha}
          href={commit.url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-start gap-2 group"
        >
          <GitCommit className="w-3.5 h-3.5 text-zinc-500 mt-0.5 shrink-0" />
          <div>
            <p className="text-xs text-zinc-400 group-hover:text-zinc-200 transition-colors leading-snug line-clamp-1">
              {commit.message}
            </p>
            <p className="text-[10px] text-zinc-600">
              <code className="bg-zinc-800 px-1 rounded">{commit.sha}</code>
              {' · '}{commit.author}{' · '}{timeAgo(commit.date)}
            </p>
          </div>
        </a>
      ))}
    </div>
  )
}

export function ProjectsPage() {
  const qc = useQueryClient()
  const [showCreate, setShowCreate] = useState(false)
  const [expandedId, setExpandedId] = useState<string | null>(null)

  const { data: projects = [], isLoading } = useQuery<(Project & { _count: { tasks: number } })[]>({
    queryKey: ['projects'],
    queryFn: async () => (await api.get('/api/projects')).data,
  })

  const deleteProject = useMutation({
    mutationFn: (id: string) => api.delete(`/api/projects/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['projects'] }),
  })

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-lg font-semibold text-zinc-100">Proyectos</h2>
          <p className="text-sm text-zinc-500 mt-0.5">{projects.length} proyecto{projects.length !== 1 ? 's' : ''}</p>
        </div>
        <Button
          onClick={() => setShowCreate(true)}
          className="bg-indigo-500 hover:bg-indigo-600 text-white gap-1.5 h-8 px-3 text-sm"
        >
          <Plus className="w-3.5 h-3.5" />
          Nuevo proyecto
        </Button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-48 bg-[#1a1a1d] rounded-xl" />)}
        </div>
      ) : projects.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-zinc-600 border border-dashed border-[#2a2a2d] rounded-2xl">
          <Layers className="w-10 h-10 mb-3" />
          <p className="text-sm font-medium text-zinc-500">Sin proyectos aún</p>
          <p className="text-xs mt-1">Crea tu primer proyecto para comenzar a generar tareas</p>
          <Button
            onClick={() => setShowCreate(true)}
            className="mt-4 bg-indigo-500 hover:bg-indigo-600 text-white gap-1.5 h-8 px-3 text-sm"
          >
            <Plus className="w-3.5 h-3.5" />
            Crear proyecto
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {projects.map(project => (
            <div
              key={project.id}
              className="bg-[#111113] border border-[#2a2a2d] rounded-xl overflow-hidden hover:border-[#3a3a3d] transition-colors"
            >
              {/* Color bar */}
              <div className="h-1" style={{ backgroundColor: project.color }} />

              <div className="p-5">
                {/* Header */}
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div className="min-w-0">
                    <h3 className="font-semibold text-zinc-100 text-sm truncate">{project.name}</h3>
                    {project.description && (
                      <p className="text-xs text-zinc-500 mt-0.5 line-clamp-2 leading-relaxed">
                        {project.description}
                      </p>
                    )}
                  </div>
                  <button
                    onClick={() => {
                      if (confirm(`¿Eliminar "${project.name}"? Se eliminarán todas sus tareas.`))
                        deleteProject.mutate(project.id)
                    }}
                    className="text-zinc-600 hover:text-red-400 hover:bg-red-500/10 p-1 rounded transition-colors shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Stack */}
                {project.techStack && (
                  <div className="flex flex-wrap gap-1 mb-3">
                    {project.techStack.split(',').map(t => (
                      <span key={t} className="text-[10px] px-1.5 py-0.5 rounded bg-[#1a1a1d] text-zinc-400 border border-[#2a2a2d]">
                        {t.trim()}
                      </span>
                    ))}
                  </div>
                )}

                {/* Stats */}
                <div className="flex items-center gap-3 text-xs text-zinc-500 mb-3">
                  <span className="flex items-center gap-1">
                    <Layers className="w-3 h-3" />
                    {project._count?.tasks ?? 0} tareas
                  </span>
                  {project.githubRepo && (
                    <a
                      href={project.githubRepo}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 hover:text-zinc-300 transition-colors"
                      onClick={e => e.stopPropagation()}
                    >
                      <Github className="w-3 h-3" />
                      GitHub
                      <ExternalLink className="w-2.5 h-2.5" />
                    </a>
                  )}
                  <span className="ml-auto text-zinc-600">{formatDate(project.createdAt)}</span>
                </div>

                {/* Actividad toggle */}
                <button
                  onClick={() => setExpandedId(expandedId === project.id ? null : project.id)}
                  className="flex items-center gap-1 text-xs text-zinc-500 hover:text-zinc-300 transition-colors"
                >
                  <ChevronRight className={`w-3.5 h-3.5 transition-transform ${expandedId === project.id ? 'rotate-90' : ''}`} />
                  Actividad reciente
                </button>

                {expandedId === project.id && (
                  <ProjectActivity projectId={project.id} />
                )}

                {/* Actions */}
                <div className="flex gap-2 mt-4 pt-4 border-t border-[#2a2a2d]">
                  <Link
                    to={`/generate?projectId=${project.id}`}
                    className="flex-1 text-center text-xs py-1.5 rounded-md bg-indigo-500/15 text-indigo-400 hover:bg-indigo-500/25 transition-colors font-medium"
                  >
                    Generar tareas
                  </Link>
                  <Link
                    to={`/tasks?projectId=${project.id}`}
                    className="flex-1 text-center text-xs py-1.5 rounded-md bg-[#1a1a1d] text-zinc-400 hover:text-zinc-200 hover:bg-[#222225] transition-colors"
                  >
                    Ver tareas
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showCreate && <CreateProjectModal onClose={() => setShowCreate(false)} />}
    </div>
  )
}
